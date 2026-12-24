import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { linesFor, SITUATIONS } from "../src/core/changes";
import { isAdded, LANGS } from "../src/core/langs";
import { fromEditable } from "../src/core/saved";
import type { Voice } from "../src/core/types";

// A real Postgres in memory. Only the sign-in part Amplify provides is imitated here;
// scripts/check-families.mjs repeats the family test on Amplify's own local backend in CI.
const db = new PGlite();
const lines = { changes: ["Guests come at 7."], stays: [], ends: ["I don't know when they leave."], choice: ["You don't have to say hello."] };
const needs = { "I don't know when they leave.": "ROOM_FREE" };

async function as(role: string, user = "") {
  await db.exec("reset role");
  await db.query("select set_config('test.user', $1, false)", [user]);
  await db.exec(`set role ${role}`);
}
const save = async (shown = false, l: unknown = lines) =>
  (await db.query<{ id: string }>("select public.save_card($1,$2,$3) id", [JSON.stringify(l), JSON.stringify(needs), shown])).rows[0]!.id;
const change = async (id: string, version: number, l: unknown) =>
  (await db.query<{ v: number }>("select public.change_card($1,$2,$3,'{}') v", [id, version, JSON.stringify(l)])).rows[0]!.v;
const count = async (table: string) => (await db.query(`select 1 from public.${table}`)).rows.length;

beforeAll(async () => {
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth."user" (id text primary key);
    create function auth.uid() returns text language sql stable as $$ select nullif(current_setting('test.user', true), '') $$;
    grant usage on schema auth to anon, authenticated;`);
  for (const f of readdirSync("migrations").filter((f) => f.endsWith(".sql")).sort()) await db.exec(readFileSync(`migrations/${f}`, "utf8"));
});
beforeEach(async () => {
  await db.exec(`reset role; delete from auth."user"; insert into auth."user" values ('family-a'), ('family-b')`);
  await as("authenticated", "family-a");
});

describe("family A and family B", () => {
  it("A sees A's card and B sees nothing", async () => {
    await save();
    expect([await count("cards"), await count("card_versions")]).toEqual([1, 1]);
    await as("authenticated", "family-b");
    expect([await count("cards"), await count("card_versions")]).toEqual([0, 0]);
  });
  it("B cannot change, show, delete or add to A's card, even knowing its id", async () => {
    const id = await save();
    await as("authenticated", "family-b");
    await expect(change(id, 1, lines)).rejects.toThrow(/card_missing/);
    expect((await db.query("update public.card_versions set shown_at = now() where card_id = $1 returning 1", [id])).rows).toHaveLength(0);
    expect((await db.query("delete from public.cards where id = $1 returning 1", [id])).rows).toHaveLength(0);
    await expect(db.query("insert into public.card_versions (card_id, version, lines) values ($1, 1, $2)", [id, JSON.stringify(lines)])).rejects.toThrow();
    await as("authenticated", "family-a");
    expect((await db.query("select shown_at from public.card_versions")).rows).toEqual([{ shown_at: null }]);
  });
  it("nobody can name another owner", async () => {
    await expect(db.query("insert into public.cards (owner_id) values ('family-b')")).rejects.toThrow(/permission denied/);
    await save();
    await expect(db.query("update public.card_versions set owner_id = 'family-b'")).rejects.toThrow(/permission denied/);
  });
  it("a signed-out visitor gets nothing", async () => {
    await save();
    await as("anon");
    await expect(count("cards")).rejects.toThrow(/permission denied/);
    await expect(count("card_versions")).rejects.toThrow(/permission denied/);
    await expect(save()).rejects.toThrow(/permission denied/);
    await expect(db.query("select public.my_id()")).rejects.toThrow(/permission denied/);
  });
});

describe("a card the child has seen", () => {
  it("cannot be changed, not even straight in the table", async () => {
    await save(true);
    await expect(db.query("update public.card_versions set lines = $1", [JSON.stringify({ ...lines, stays: ["x"] })])).rejects.toThrow(/card_frozen/);
    await expect(db.query("update public.card_versions set shown_at = null")).rejects.toThrow(/card_frozen/);
    await expect(db.query("delete from public.card_versions")).rejects.toThrow(/permission denied/);
  });
  it("gets a new version, and the old one stays as it was", async () => {
    const id = await save(true);
    expect(await change(id, 1, { ...lines, stays: ["I am here."] })).toBe(2);
    const { rows } = await db.query<{ version: number; lines: unknown; shown: boolean }>("select version, lines, shown_at is not null shown from public.card_versions order by version");
    expect(rows).toEqual([{ version: 1, lines, shown: true }, { version: 2, lines: { ...lines, stays: ["I am here."] }, shown: false }]);
  });
  it("cannot lose the child's choices", async () => {
    const id = await save(true);
    await expect(change(id, 1, { ...lines, choice: [] })).rejects.toThrow(/card_choice/);
  });
});

describe("a card nobody has seen", () => {
  it("is changed in place", async () => {
    const id = await save();
    expect(await change(id, 1, { ...lines, stays: ["I am here."] })).toBe(1);
    expect(await count("card_versions")).toBe(1);
  });
  it("cannot get a second version or skip one", async () => {
    const id = await save();
    await expect(db.query("insert into public.card_versions (card_id, version, lines) values ($1, 2, $2)", [id, JSON.stringify(lines)])).rejects.toThrow(/card_version/);
  });
  it("is not overwritten by an older screen", async () => {
    const id = await save(true);
    await change(id, 1, { ...lines, stays: ["one"] });
    await expect(change(id, 1, { ...lines, stays: ["two"] })).rejects.toThrow(/card_stale/);
  });
});

describe("cards that explain a change", () => {
  const cards = (kinds: Parameters<typeof linesFor>[0], v: Voice) => fromEditable(linesFor(kinds).map((l) => ({ section: l.section, line: l.say(v), need: l.need })));
  const voices: Voice[] = [{ lang: "en", parent: "f", child: "m" }, { lang: "ar", parent: "f", child: "f" }, { lang: "ar", parent: "m", child: "m" },
    ...LANGS.filter(isAdded).map((lang): Voice => ({ lang, parent: "f", child: "f" }))];
  it.each(voices.map((v) => [v.lang, v.parent, v.child, v] as const))("are accepted for every kind of change, and for all of them at once (%s, %s, %s)", async (_l, _p, _c, v) => {
    for (const kinds of [...SITUATIONS.map((s) => [s]), [...SITUATIONS]]) {
      const c = cards(kinds, v);
      const { rows } = await db.query<{ id: string }>("select public.save_card($1,$2,false) id", [JSON.stringify(c.lines), JSON.stringify(c.needs)]);
      expect((await db.query("select lines, needs from public.card_versions where card_id = $1", [rows[0]!.id])).rows).toEqual([c]);
    }
  });
});

describe("limits and deletion", () => {
  it.each([[{}], [[]], [null], [{ ...lines, ends: "x" }], [{ changes: [], stays: [], ends: [], choice: [] }], [{ ...lines, stays: ["x".repeat(17000)] }]])(
    "refuses lines that are not a card", async (bad) => { await expect(save(false, bad)).rejects.toThrow(); expect(await count("cards")).toBe(0); });
  it("stops at 40 cards for one family", async () => {
    for (let i = 0; i < 40; i++) await save();
    await expect(save()).rejects.toThrow(/card_limit/);
    await as("authenticated", "family-b");
    await save();
  });
  it("stops at 25 versions of one card", async () => {
    const id = await save(true);
    for (let v = 1; v < 25; v++) { await change(id, v, { ...lines, stays: [`v${v}`] }); await db.query("update public.card_versions set shown_at = now() where card_id = $1 and shown_at is null", [id]); }
    await expect(change(id, 25, lines)).rejects.toThrow(/card_full/);
  });
  it("deleting a card deletes every version", async () => {
    const id = await save(true);
    await change(id, 1, lines);
    await db.query("delete from public.cards where id = $1", [id]);
    expect(await count("card_versions")).toBe(0);
  });
  it("deleting the account deletes that family's cards only", async () => {
    await save(true);
    await as("authenticated", "family-b"); await save();
    await db.exec(`reset role; delete from auth."user" where id = 'family-a'`);
    expect((await db.query("select owner_id from public.cards")).rows).toEqual([{ owner_id: "family-b" }]);
    expect(await count("card_versions")).toBe(1);
  });
});
