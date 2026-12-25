import { randomBytes } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

const db = new PGlite();
async function as(role: string, user = "") {
  await db.exec("reset role");
  await db.query("select set_config('test.user', $1, false)", [user]);
  await db.exec(`set role ${role}`);
}
const add = async (name = "Evening syrup", times: unknown = ["08:00", "20:00"]) =>
  (await db.query<{ id: string }>("insert into public.medicines (name, times) values ($1, $2) returning id", [name, times])).rows[0]!.id;
/** A day counted from today in UTC, which is how the database counts. */
const day = (n = 0) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
const newPress = () => randomBytes(16).toString("hex");
const give = (id: string, slot = "08:00", { on = day(), at = ago(5), by = "mother", press = newPress() } = {}) => db.query("select public.record_dose($1, $2, $3, $4, $5, $6)", [id, on, slot, at, by, press]);
const doses = async () => (await db.query("select slot, given_by from public.doses order by day, slot")).rows;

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

describe("one dose, one record", () => {
  it("refuses a second record of the same dose and keeps the first", async () => {
    const id = await add();
    await give(id);
    await expect(give(id, "08:00", { by: "father" })).rejects.toThrow(/dose_recorded/);
    expect(await doses()).toEqual([{ slot: "08:00", given_by: "mother" }]);
  });
  it("takes the same press twice without a word, because a browser can send it again when the answer gets lost", async () => {
    const id = await add(), press = newPress();
    await give(id, "08:00", { press }); await give(id, "08:00", { press });
    expect(await doses()).toHaveLength(1);
    await expect(give(id, "08:00")).rejects.toThrow(/dose_recorded/);
    await expect(give(id, "20:00", { press: "x" })).rejects.toThrow();
  });
  it("takes the next dose, the same time yesterday, and the same time of another medicine", async () => {
    const id = await add(), drops = await add("Drops");
    await give(id); await give(id, "20:00"); await give(id, "08:00", { on: day(-1), at: ago(24 * 60) }); await give(drops);
    expect(await doses()).toHaveLength(4);
  });
  it("cannot be edited, only deleted and made again", async () => {
    const id = await add();
    await give(id);
    await expect(db.query("update public.doses set given_by = 'father'")).rejects.toThrow(/permission denied/);
    await db.query("delete from public.doses where medicine_id = $1 and slot = '08:00'", [id]);
    await give(id, "08:00", { by: "father" });
    expect(await doses()).toEqual([{ slot: "08:00", given_by: "father" }]);
  });
  it("refuses a dose from the future, an old day, a time that is not on the list, and an unknown giver", async () => {
    const id = await add();
    await expect(give(id, "08:00", { at: ago(-60) })).rejects.toThrow(/dose_time/);
    await expect(give(id, "08:00", { at: ago(5 * 24 * 60) })).rejects.toThrow(/dose_time/);
    await expect(give(id, "08:00", { on: day(-3) })).rejects.toThrow(/dose_day/);
    await expect(give(id, "08:00", { on: day(2) })).rejects.toThrow(/dose_day/);
    await expect(give(id, "09:00")).rejects.toThrow(/dose_slot/);
    await expect(give(id, "08:00", { by: "nobody" })).rejects.toThrow();
    expect(await doses()).toEqual([]);
  });
  it("a phone with a fast clock never records a time that has not come", async () => {
    await give(await add(), "08:00", { at: ago(-5) });
    expect((await db.query("select given_at <= now() ok from public.doses")).rows).toEqual([{ ok: true }]);
  });
  it("stays when the times are changed", async () => {
    const id = await add();
    await give(id);
    await db.query("update public.medicines set times = $1", [["09:00"]]);
    expect(await doses()).toHaveLength(1);
    await expect(give(id, "20:00")).rejects.toThrow(/dose_slot/);
  });
});

describe("one medicine, one list of doses", () => {
  // The name must be the whole message: the data service hides the words of the index, so those would never reach the page.
  it("refuses the same name twice and says so by name, so two phones cannot list each dose twice", async () => {
    const id = await add("Evening syrup"), drops = await add("Drops");
    await expect(add("evening Syrup", ["09:00"])).rejects.toThrow(/^medicine_name_taken$/);
    await expect(db.query("update public.medicines set name = 'EVENING SYRUP' where id = $1", [drops])).rejects.toThrow(/^medicine_name_taken$/);
    await db.query("update public.medicines set name = 'Evening syrup', times = '{21:00}' where id = $1", [id]);
    await as("authenticated", "family-b");
    await add("Evening syrup");
  });
});

describe("family A and family B", () => {
  it("B sees nothing of A's, and cannot change, record, delete or add to it, even knowing its id", async () => {
    const id = await add();
    await give(id);
    await as("authenticated", "family-b");
    for (const table of ["medicines", "doses"]) {
      expect((await db.query(`select 1 from public.${table}`)).rows).toEqual([]);
      expect((await db.query(`delete from public.${table} returning 1`)).rows).toEqual([]);
    }
    expect((await db.query("update public.medicines set name = 'x' returning 1")).rows).toEqual([]);
    await expect(give(id, "20:00")).rejects.toThrow(/dose_slot/);
    await as("authenticated", "family-a");
    expect((await db.query("select name from public.medicines")).rows).toEqual([{ name: "Evening syrup" }]);
    expect(await doses()).toHaveLength(1);
  });
  it("nobody can name another owner", async () => {
    await expect(db.query("insert into public.medicines (owner_id, name, times) values ('family-b', 'x', '{08:00}')")).rejects.toThrow(/permission denied/);
    const id = await add();
    await expect(db.query("insert into public.doses (medicine_id, owner_id, day, slot, given_at, given_by, press) values ($1, 'family-b', $2, '08:00', now(), 'mother', $3)", [id, day(), newPress()])).rejects.toThrow(/permission denied/);
  });
  it("a signed-out visitor gets nothing", async () => {
    const id = await add();
    await as("anon");
    await expect(db.query("select * from public.medicines")).rejects.toThrow(/permission denied/);
    await expect(db.query("select * from public.doses")).rejects.toThrow(/permission denied/);
    await expect(give(id)).rejects.toThrow(/permission denied/);
  });
});

describe("limits and deletion", () => {
  it.each([["", ["08:00"]], [" x", ["08:00"]], ["x".repeat(61), ["08:00"]], ["x", []], ["x", null], ["x", ["8:00"]], ["x", ["24:00"]], ["x", ["20:00", "08:00"]], ["x", ["08:00", "08:00"]], ["x", ["01:00", "02:00", "03:00", "04:00", "05:00", "06:00", "07:00"]]])(
    "refuses a medicine called %j at %j", async (name, times) => { await expect(add(name, times)).rejects.toThrow(); });
  it("stops at 20 medicines for one family", async () => {
    for (let i = 0; i < 20; i++) await add(`m${i}`);
    await expect(add()).rejects.toThrow(/medicine_limit/);
    await as("authenticated", "family-b");
    await add();
  });
  it("changing the times again and again cannot fill the database", async () => {
    const id = await add("x", ["00:00"]);
    for (let i = 0; i < 12; i++) { const t = `${String(i).padStart(2, "0")}:30`; await db.query("update public.medicines set times = $1", [[t]]); await give(id, t); }
    await db.query("update public.medicines set times = '{13:30}'");
    await expect(give(id, "13:30")).rejects.toThrow(/dose_limit/);
  });
  it("forgets records older than a week when a new one is made", async () => {
    const id = await add();
    await db.exec("reset role; alter table public.doses disable trigger guard_dose");
    for (const n of [-20, -9, -8, -6]) await db.query("insert into public.doses (medicine_id, owner_id, day, slot, given_at, given_by, press) values ($1, 'family-a', $2, '08:00', now(), 'mother', $3)", [id, day(n), newPress()]);
    await db.exec("alter table public.doses enable trigger guard_dose");
    await as("authenticated", "family-a");
    await give(id);
    expect((await db.query<{ d: string }>("select day::text d from public.doses order by day")).rows.map((r) => r.d)).toEqual([day(-8), day(-6), day()]);
  });
  it("deleting a medicine deletes its records, and deleting the account deletes that family's only", async () => {
    await give(await add());
    await db.query("delete from public.medicines");
    expect(await doses()).toEqual([]);
    await give(await add());
    await as("authenticated", "family-b"); await give(await add());
    await db.exec(`reset role; delete from auth."user" where id = 'family-a'`);
    expect((await db.query("select owner_id from public.medicines")).rows).toEqual([{ owner_id: "family-b" }]);
    expect((await db.query("select owner_id from public.doses")).rows).toEqual([{ owner_id: "family-b" }]);
  });
});
