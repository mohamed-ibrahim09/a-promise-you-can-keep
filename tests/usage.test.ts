import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

// A real Postgres in memory, with the roles Amplify provides.
const db = new PGlite();
const call = async (visitor: string, per: number, total: number) =>
  (await db.query<{ ok: boolean }>("select public.claim_ai_call($1,$2,$3) ok", [visitor, per, total])).rows[0]?.ok;
const as = (role: string) => db.exec(`reset role; set role ${role}`);

beforeAll(async () => {
  await db.exec("create role anon; create role authenticated; create role service_role bypassrls;");
  await db.exec(readFileSync("migrations/20261224180000_ai_usage.sql", "utf8"));
});
beforeEach(async () => { await db.exec("reset role; delete from public.ai_days"); await as("service_role"); });

describe("daily AI limit in the database", () => {
  it("stops one visitor without stopping others", async () => {
    expect([await call("a", 2, 10), await call("a", 2, 10), await call("a", 2, 10)]).toEqual([true, true, false]);
    expect(await call("b", 2, 10)).toBe(true);
  });
  it("stops everyone at the total, even with a new address each time", async () => {
    const r = []; for (let i = 0; i < 5; i++) r.push(await call(`v${i}`, 5, 3));
    expect(r).toEqual([true, true, true, false, false]);
  });
  it("can be switched off with a limit of 0", async () => expect(await call("a", 5, 0)).toBe(false));
  it("does not store the visitor's address", async () => {
    await call("203.0.113.7", 5, 5);
    const rows = await db.query("select * from public.ai_visitors");
    expect(JSON.stringify(rows.rows)).not.toContain("203.0.113.7");
  });
  it("deletes yesterday's rows", async () => {
    await db.exec("insert into public.ai_days(day) values (current_date - 3)");
    await call("a", 5, 5);
    expect((await db.query("select 1 from public.ai_days")).rows).toHaveLength(1);
  });
  it.each(["anon", "authenticated"])("is closed to %s", async (role) => {
    await as(role);
    await expect(call("a", 5, 5)).rejects.toThrow(/permission denied/);
    await expect(db.query("select * from public.ai_days")).rejects.toThrow(/permission denied/);
    await expect(db.query("select * from public.ai_visitors")).rejects.toThrow(/permission denied/);
  });
});
