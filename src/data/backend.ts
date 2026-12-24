import { createClient } from "@aws-amplifygen3/backend-client-js";
import { allLines, openingOf, type Card, type CardLines } from "@/core/card";
import { ANSWERS, REQUESTS, type GuestAnswer, type GuestRequest } from "@/core/guest";
import { readDoses, readMedicines, type Dose, type Giver, type Medicine } from "@/core/medicine";
import { parseLines, parseNeeds, type Draft, type Needs } from "@/core/saved";
import type { Lang } from "@/core/types";

// Browser only. The parent's own sign-in token goes with every call, and the database decides what they see.
const connect = (url: string, key: string) => createClient<any>(url, key);
export type Backend = ReturnType<typeof connect>;
let client: Promise<Backend> | undefined;

export function backend(): Promise<Backend> {
  client ??= fetch("/api/backend").then(async (res) => {
    if (!res.ok) throw new Error("no_backend");
    const { url, key } = (await res.json()) as { url: string; key: string };
    return connect(url, key);
  });
  client.catch(() => { client = undefined; }); // so the next try asks again
  return client;
}

export interface SavedCard { id: string; savedAt: string; needs: Needs; card: Card }
interface Row { card_id: string; version: number; lines: unknown; needs: unknown; shown_at: string | null; created_at: string }

/** Newest version of each card, with what changed since the version the child saw before it. */
export function toCards(rows: readonly Row[]): SavedCard[] {
  const byCard = new Map<string, Row[]>();
  for (const r of rows) byCard.set(r.card_id, [...(byCard.get(r.card_id) ?? []), r]);
  return [...byCard].flatMap(([id, list]) => {
    const [last, before] = list.sort((a, b) => b.version - a.version);
    const lines = parseLines(last!.lines), needs = parseNeeds(last!.needs);
    if (!lines || !needs) return [];
    const old = before && parseLines(before.lines);
    return [{ id, savedAt: last!.created_at, needs, card: { version: last!.version, lines, shownAt: last!.shown_at, opening: old ? openingOf(allLines(old), allLines(lines)) : null } }];
  }).sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

const must = <T>({ data, error }: { data: T; error: { message?: string; code?: string } | null }): T => {
  if (error) throw new Error(/(?:card|ask|medicine|dose)_\w+/.exec(error.message ?? "")?.[0] ?? error.code ?? "failed");
  return data;
};

export const loadCards = async (b: Backend) =>
  toCards(must(await b.from("card_versions").select("card_id, version, lines, needs, shown_at, created_at").order("created_at", { ascending: false })) as Row[]);
export const saveDraft = async (b: Backend, d: Draft) =>
  must(await b.rpc("save_card", { p_lines: d.lines, p_needs: d.needs, p_shown: d.shown })) as string;
export const changeCard = async (b: Backend, c: SavedCard, lines: CardLines, needs: Needs) =>
  must(await b.rpc("change_card", { p_card: c.id, p_version: c.card.version, p_lines: lines, p_needs: needs })) as number;

/** Freezes this version. Called before the child sees it, never after. */
export async function markCardShown(b: Backend, c: SavedCard) {
  if (c.card.shownAt) return;
  const rows = must(await b.from("card_versions").update({ shown_at: new Date().toISOString() }).eq("card_id", c.id).eq("version", c.card.version).select("version")) as unknown[];
  if (!rows.length) throw new Error("card_missing");
}
export async function deleteCard(b: Backend, id: string) {
  must(await b.from("cards").delete().eq("id", id).select("id"));
}

export interface Ask { id: string; request: GuestRequest; answer: GuestAnswer | null; expiresAt: string; open: boolean }
const hex = (bytes: Uint8Array) => [...bytes].map((n) => n.toString(16).padStart(2, "0")).join("");
export async function loadAsks(b: Backend): Promise<Ask[]> {
  const rows = must(await b.from("guest_asks").select("id, request, answer, expires_at").order("created_at", { ascending: false })) as { id: string; request: string; answer: string | null; expires_at: string }[];
  return rows.filter((r) => (REQUESTS as readonly string[]).includes(r.request) && (r.answer === null || (ANSWERS as readonly string[]).includes(r.answer)))
    .map((r) => ({ id: r.id, request: r.request as GuestRequest, answer: r.answer as GuestAnswer | null, expiresAt: r.expires_at, open: Date.parse(r.expires_at) > Date.now() }));
}
/** The link's secret is made here and goes only into the link. The database gets its fingerprint, which opens nothing. */
export async function createAsk(b: Backend, request: GuestRequest, lang: Lang): Promise<string> {
  const token = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)));
  must(await b.from("guest_asks").insert({ token_hash: hex(digest), request, lang }).select("id"));
  return `${location.origin}/guest#${token}`;
}
export async function deleteAsk(b: Backend, id: string) {
  must(await b.from("guest_asks").delete().eq("id", id).select("id"));
}
/** Newest days first, so if the list were ever cut short, today's records would be the last to go. */
export async function loadMedicines(b: Backend, from: string): Promise<{ medicines: Medicine[]; doses: Dose[] }> {
  const [medicines, doses] = await Promise.all([
    b.from("medicines").select("id, name, times, created_at").order("created_at"),
    b.from("doses").select("medicine_id, day, slot, given_at, given_by, press").gte("day", from).order("day", { ascending: false }),
  ]);
  return { medicines: readMedicines(must(medicines)), doses: readDoses(must(doses)) };
}
export async function saveMedicine(b: Backend, id: string | null, name: string, times: readonly string[]) {
  const row = { name, times };
  const rows = must(await (id ? b.from("medicines").update(row).eq("id", id).select("id") : b.from("medicines").insert(row).select("id"))) as unknown[];
  if (!rows.length) throw new Error("medicine_missing");
}
export async function deleteMedicine(b: Backend, id: string) {
  must(await b.from("medicines").delete().eq("id", id).select("id"));
}
/** Made once for each press of the button. A browser can send the same press twice when the answer gets lost. */
export const newPress = () => hex(crypto.getRandomValues(new Uint8Array(16)));
/** The database keeps one record per dose. If another press was first, this throws "dose_recorded". */
export async function recordDose(b: Backend, d: { medicine: string; day: string; slot: string; at: Date; by: Giver; press: string }) {
  must(await b.rpc("record_dose", { p_medicine: d.medicine, p_day: d.day, p_slot: d.slot, p_given_at: d.at.toISOString(), p_given_by: d.by, p_press: d.press }));
}
/** Removes only the record the parent was looking at. One that another phone made since then stays. */
export async function removeDose(b: Backend, d: Dose) {
  const rows = must(await b.from("doses").delete().eq("medicine_id", d.medicine).eq("day", d.day).eq("slot", d.slot).eq("press", d.press).select("day")) as unknown[];
  if (!rows.length) throw new Error("dose_changed");
}
export async function deleteAccount(b: Backend) {
  const { data } = await b.auth.getSession();
  const res = await fetch("/api/account", { method: "DELETE", headers: { Authorization: `Bearer ${data.session?.access_token ?? ""}` } });
  if (!res.ok) throw new Error("failed");
  await b.auth.signOut().catch(() => {});
}
