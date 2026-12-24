import { readdirSync, readFileSync } from "node:fs";
import { createHash, randomBytes } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { LANGS } from "../src/core/langs";

const db = new PGlite();
const token = () => randomBytes(32).toString("base64url");
const hash = (t: string) => createHash("sha256").update(t).digest("hex");
async function as(role: string, user = "") {
  await db.exec("reset role");
  await db.query("select set_config('test.user', $1, false)", [user]);
  await db.exec(`set role ${role}`);
}
const ask = (t: string, request = "QUIET", lang = "ar") =>
  db.query("insert into public.guest_asks (token_hash, request, lang) values ($1, $2, $3)", [hash(t), request, lang]);
/** What our own server calls for the guest. */
async function guest(t: string, answer: string | null = null) {
  await as("service_role");
  const { rows } = await db.query("select * from public.guest_ask($1, $2)", [t, answer]);
  await as("authenticated", "family-a");
  return rows;
}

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

describe("the guest link", () => {
  it("shows one request, takes one answer, and keeps the first", async () => {
    const t = token();
    await ask(t);
    expect(await guest(t)).toEqual([{ request: "QUIET", lang: "ar", answer: null }]);
    expect(await guest(t, "try")).toEqual([{ request: "QUIET", lang: "ar", answer: "try" }]);
    expect(await guest(t, "yes")).toEqual([{ request: "QUIET", lang: "ar", answer: "try" }]);
    expect((await db.query("select answer from public.guest_asks")).rows).toEqual([{ answer: "try" }]);
  });
  it.each(LANGS)("keeps the language the parent chose (%s)", async (lang) => {
    const t = token();
    await ask(t, "QUIET", lang);
    expect(await guest(t)).toEqual([{ request: "QUIET", lang, answer: null }]);
  });
  it.each(["", "d", "deu", "DE", "d1", "deutsch", "de\n"])("does not take %j as a language", async (lang) => {
    await expect(ask(token(), "QUIET", lang)).rejects.toThrow(/guest_asks_lang_check/);
  });
  it("a wrong link and an expired link look the same, and neither can answer", async () => {
    const t = token();
    await ask(t);
    await db.exec("reset role; update public.guest_asks set expires_at = now() - interval '1 second'");
    expect(await guest(t)).toEqual([]);
    expect(await guest(t, "yes")).toEqual([]);
    expect(await guest(token(), "yes")).toEqual([]);
    expect((await db.query("select answer from public.guest_asks")).rows).toEqual([{ answer: null }]);
  });
  it("the link's secret is not stored, and nobody can read its hash", async () => {
    const t = token();
    await ask(t);
    await expect(db.query("select token_hash from public.guest_asks")).rejects.toThrow(/permission denied/);
    await db.exec("reset role");
    expect(JSON.stringify((await db.query("select * from public.guest_asks")).rows)).not.toContain(t);
  });
  it("only the server can use a link, and only the family sees the answer", async () => {
    const t = token();
    await ask(t);
    for (const [role, user] of [["anon", ""], ["authenticated", "family-a"], ["authenticated", "family-b"]] as const) {
      await as(role, user);
      await expect(db.query("select * from public.guest_ask($1, 'yes')", [t])).rejects.toThrow(/permission denied/);
    }
    expect((await db.query("select id from public.guest_asks")).rows).toEqual([]);
    expect((await db.query("delete from public.guest_asks returning id")).rows).toEqual([]);
    await as("anon");
    await expect(db.query("select id from public.guest_asks")).rejects.toThrow(/permission denied/);
  });
  it("a parent cannot write an answer, a new date or free text", async () => {
    await ask(token());
    await expect(db.query("update public.guest_asks set answer = 'yes'")).rejects.toThrow(/permission denied/);
    await expect(db.query("insert into public.guest_asks (token_hash, request, lang, expires_at) values ($1,'QUIET','en', now() + interval '1 year')", [hash("x")])).rejects.toThrow(/permission denied/);
    await expect(ask(token(), "Please send money")).rejects.toThrow(/check constraint/);
    await expect(guest(token(), "maybe")).resolves.toEqual([]);
  });
  it("stops at ten open requests, and old ones do not count", async () => {
    for (let i = 0; i < 10; i++) await ask(token());
    await expect(ask(token())).rejects.toThrow(/ask_limit/);
    await db.exec("reset role; update public.guest_asks set expires_at = now() - interval '1 day'");
    await as("authenticated", "family-a");
    await ask(token());
  });
  it("goes away with the account", async () => {
    await ask(token());
    await db.exec(`reset role; delete from auth."user" where id = 'family-a'`);
    expect((await db.query("select 1 from public.guest_asks")).rows).toEqual([]);
  });
});
