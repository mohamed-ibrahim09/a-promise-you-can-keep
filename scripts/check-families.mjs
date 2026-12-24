// Signs up two made-up families and checks that neither can touch the other's cards.
// It creates accounts, so it only runs against a backend on this computer.
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { createClient } from "@aws-amplifygen3/backend-client-js";

const site = process.argv[2] ?? "http://localhost:3000";
const { url, key } = await (await fetch(`${site}/api/backend`)).json();
for (const u of [site, url]) assert.ok(["localhost", "127.0.0.1"].includes(new URL(u).hostname), "local backends only");

const password = randomBytes(18).toString("base64url"), run = randomBytes(4).toString("hex");
const lines = { changes: [], stays: [], ends: ["I don't know when they will leave."], choice: ["You don't have to say hello."] };
const refused = ({ data, error }, why) => assert.ok(error || (Array.isArray(data) && !data.length), why);
const ok = ({ data, error }) => { assert.equal(error, null, error?.message); return data; };
const step = (name) => console.log("ok:", name);

async function family(tag) {
  const b = createClient(url, key), email = `${tag}-${run}@example.com`;
  ok(await b.auth.signUp.email({ email, password, name: "Parent" }));
  ok(await b.auth.signIn.email({ email, password }));
  return { b, email };
}
const [a, b] = await Promise.all([family("a"), family("b")]);
step("two families signed up");

const id = ok(await a.b.rpc("save_card", { p_lines: lines, p_needs: {}, p_shown: false }));
const mine = (x) => x.b.from("card_versions").select("card_id, version, lines, shown_at").order("version");
assert.equal(ok(await mine(a)).length, 1);
assert.equal(ok(await mine(b)).length, 0);
step("A sees A's card, B sees none");

const change = (x, version, l) => x.b.rpc("change_card", { p_card: id, p_version: version, p_lines: l, p_needs: {} });
const show = (x) => x.b.from("card_versions").update({ shown_at: new Date().toISOString() }).eq("card_id", id).select("version");
refused(await change(b, 1, lines), "B changed A's card");
refused(await show(b), "B showed A's card");
refused(await b.b.from("cards").delete().eq("id", id).select("id"), "B deleted A's card");
refused(await b.b.from("card_versions").insert({ card_id: id, version: 2, lines }).select(), "B added to A's card");
refused(await a.b.from("cards").insert({ owner_id: "someone-else" }).select(), "A named another owner");
step("B cannot change, show, delete or add to it, knowing its id");

const visitor = createClient(url, key);
refused(await visitor.from("card_versions").select("*"), "a visitor read cards");
refused(await visitor.rpc("save_card", { p_lines: lines, p_needs: {}, p_shown: false }), "a visitor saved a card");
refused(await a.b.from("ai_days").select("*"), "a parent read the AI counters");
step("a signed-out visitor gets nothing");

assert.equal(ok(await show(a)).length, 1);
const frozen = await a.b.from("card_versions").update({ lines: { ...lines, stays: ["x"] } }).eq("card_id", id).select();
assert.match(frozen.error?.message ?? "", /card_frozen/);
assert.equal(ok(await change(a, 1, { ...lines, stays: ["I am here all evening."] })), 2);
assert.match((await change(a, 1, lines)).error?.message ?? "", /card_stale/);
assert.deepEqual(ok(await mine(a))[0].lines, lines);
step("a shown card is frozen and an edit makes version 2");

const secret = randomBytes(32).toString("base64url");
const askRow = { token_hash: createHash("sha256").update(secret).digest("hex"), request: "QUIET", lang: "en" };
ok(await a.b.from("guest_asks").insert(askRow).select("id"));
const guest = async (body) => { const r = await fetch(`${site}/api/guest`, { method: "POST", headers: { "Content-Type": "application/json", "sec-fetch-site": "same-origin" }, body: JSON.stringify(body) }); return [r.status, await r.json()]; };
assert.deepEqual(await guest({ token: secret }), [200, { request: "QUIET", lang: "en", answer: null }]);
assert.deepEqual(await guest({ token: secret, answer: "try" }), [200, { request: "QUIET", lang: "en", answer: "try" }]);
assert.deepEqual(await guest({ token: secret, answer: "yes" }), [200, { request: "QUIET", lang: "en", answer: "try" }]);
const wrong = await guest({ token: randomBytes(32).toString("base64url"), answer: "yes" });
assert.deepEqual(wrong, await guest({ token: "not-a-link" }));
assert.equal(wrong[0], 404);
const asks = (x) => x.b.from("guest_asks").select("answer");
assert.deepEqual(ok(await asks(a)), [{ answer: "try" }]);
assert.deepEqual(ok(await asks(b)), []);
refused(await visitor.from("guest_asks").select("answer"), "a visitor read guest answers");
refused(await a.b.from("guest_asks").select("token_hash"), "a parent read a link's hash");
refused(await a.b.from("guest_asks").update({ answer: "yes" }).eq("request", "QUIET").select("id"), "a parent wrote an answer");
refused(await visitor.rpc("guest_ask", { p_token: secret }), "a visitor called the server's function");
step("a guest link takes one answer, a wrong link says nothing, and only A sees it");

ok(await b.b.rpc("save_card", { p_lines: lines, p_needs: {}, p_shown: true }));
const token = ok(await a.b.auth.getSession()).session.access_token;
const erase = (headers) => fetch(`${site}/api/account`, { method: "DELETE", headers });
assert.equal((await erase({ Authorization: `Bearer ${token}` })).status, 403);
assert.equal((await erase({ "sec-fetch-site": "same-origin" })).status, 401);
const [head, , sig] = token.split(".");
const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(token.split(".")[1], "base64url")), sub: "someone-else" })).toString("base64url");
assert.equal((await erase({ "sec-fetch-site": "same-origin", Authorization: `Bearer ${head}.${forged}.${sig}` })).status, 401);
assert.equal((await erase({ "sec-fetch-site": "same-origin", Authorization: `Bearer ${token}` })).status, 204);
const again = createClient(url, key);
assert.ok((await again.auth.signIn.email({ email: a.email, password })).error, "A can still sign in");
assert.equal(ok(await mine(b)).length, 1);
step("A's account is deleted, a forged token is refused, B's card is untouched");
