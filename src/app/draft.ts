import { aboutIn, type About } from "@/core/guidance";
import { GIVERS, type Giver } from "@/core/medicine";
import { parseDraft, type Draft } from "@/core/saved";

/** Lines waiting for a sign-in. Kept in this browser for a day, so a password email opened in a new tab finds them. */
const KEY = "cards-to-save", DAY = 86_400_000, ASKED = "save-now", SAVED = "check-saved", GIVER = "giver", ABOUT = "about-child";
export const CHECK_WORK = "check-work", CHANGE_WORK = "change-work", GUIDANCE_WORK = "guidance-work";
/** This tab's own storage. It is empty again when the tab is closed. */
export const tab = { get: (k: string) => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k: string, v: string) => { try { sessionStorage.setItem(k, v); } catch { /* not kept */ } }, drop: (k: string) => { try { sessionStorage.removeItem(k); } catch { /* not kept */ } } };
export function putDraft(d: Draft) { tab.set(ASKED, "1"); try { localStorage.setItem(KEY, JSON.stringify({ ...d, at: Date.now() })); } catch { /* private window: lost when the tab closes */ } }
/** True once, in the tab where the parent pressed Save. A draft someone else left here is never saved without asking. */
export function askedToSave() { const yes = tab.get(ASKED) !== null; tab.drop(ASKED); return yes; }
export const markSaved = (d: Draft) => tab.set(SAVED, JSON.stringify(d.lines));
export const lastSaved = () => tab.get(SAVED) ?? "";
/** Who recorded a dose on this phone last. Nobody is chosen before that, so the first record is never a guess. */
export function lastGiver(): Giver | null { try { return GIVERS.find((g) => g === localStorage.getItem(GIVER)) ?? null; } catch { return null; } }
export function rememberGiver(g: Giver) { try { localStorage.setItem(GIVER, g); } catch { /* asked again next time */ } }
/** What calms this child and what does not. On this phone only when the parent ticks a box, so it is there the next time. */
export function keptAbout(): About | null { try { const raw = localStorage.getItem(ABOUT); return raw ? aboutIn(JSON.parse(raw)) : null; } catch { return null; } }
export function keepAbout(a: About | null) { try { if (a) localStorage.setItem(ABOUT, JSON.stringify(a)); else localStorage.removeItem(ABOUT); } catch { /* asked again next time */ } }
/** After signing out or deleting the account, the next person at this screen finds nothing. */
export function forgetEverything() { dropDraft(); keepAbout(null); try { localStorage.removeItem(GIVER); } catch { /* nothing was kept */ } for (const k of [CHECK_WORK, CHANGE_WORK, GUIDANCE_WORK, ASKED, SAVED]) tab.drop(k); }
export function dropDraft() { try { localStorage.removeItem(KEY); } catch { /* nothing was kept */ } }
export function readDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(KEY);
    const at: unknown = raw && (JSON.parse(raw) as { at?: unknown }).at;
    if (typeof at === "number" && Date.now() - at < DAY) return parseDraft(raw);
  } catch { /* unreadable: treat as none */ }
  dropDraft();
  return null;
}
