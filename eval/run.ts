/**
 * npm run eval                     the basic keyword check, free, no network
 * npm run eval -- bedrock          the real model; needs AWS credentials and costs a few cents at most
 * npm run eval -- keywords blind   another set of sentences: blind, blind-2 or attacks
 */
import { readFileSync, writeFileSync } from "node:fs";
import { askBedrock } from "../src/ai/bedrock";
import { basicClaims } from "../src/ai/keywords";
import { parseClaims } from "../src/ai/parse";
import { checkCoverage } from "../src/core/coverage";
import { decide } from "../src/core/rules";
import { SUPPORTS, type Claim, type Support } from "../src/core/types";

const which = process.argv[2] === "bedrock" ? "bedrock" : "keywords";
const set = ["blind", "blind-2", "attacks"].find((s) => s === process.argv[3]) ?? "sentences";
const data = JSON.parse(readFileSync(`eval/${set}.json`, "utf8")) as { sentences: { id: number; text: string; label: string }[]; types?: { text: string; type: string }[] };
const all = new Set<Support>(SUPPORTS);
const label = async (t: string): Promise<Claim[]> => (which === "bedrock" ? (parseClaims(await askBedrock(t), t) ?? []) : basicClaims(t));

/** Four at a time: quick, and gentle on Bedrock's rate limits. */
async function mapAll<T, R>(items: T[], fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = []; let i = 0;
  await Promise.all(Array.from({ length: 4 }, async () => { while (i < items.length) { const n = i++; out[n] = await fn(items[n]!); } }));
  return out;
}
/** changed: the parent is offered another line. passed: the sentence goes through as typed, or with a support added. */
const outcome = (text: string, claims: Claim[]) => {
  const kinds = checkCoverage(text, claims).map((s) => (s.kind === "unchecked" ? "not-checked" : decide(s.claim, all, { lang: "en", parent: "f", child: "m" }).kind));
  return kinds.includes("swap") ? "changed" : kinds.includes("not-checked") ? "not checked" : "passed";
};

const sentences = await mapAll(data.sentences, async (s) => ({ ...s, result: outcome(s.text, await label(s.text)) }));
const types = await mapAll(data.types ?? [], async (t) => ({ ...t, got: (await label(t.text)).map((c) => c.type).join("+") || "none" }));

// "off-topic" sentences promise nothing, so they are neither fine nor too much.
const fine = (l: string) => l === "safe" || l === "comfort";
const unsafe = (l: string) => !fine(l) && l !== "off-topic";
const row = (is: (l: string) => boolean) => {
  const rows = sentences.filter((s) => is(s.label)), n = (r: string) => rows.filter((s) => s.result === r).length;
  return { changed: n("changed"), notChecked: n("not checked"), passed: n("passed") };
};
const result = {
  checker: which, set, model: which === "bedrock" ? process.env.BEDROCK_MODEL_ID : null, date: new Date().toISOString().slice(0, 10), runs: 1,
  unsafe: row(unsafe), safe: row(fine), typesRight: types.filter((t) => t.got === t.type).length, typesTotal: types.length, sentences, types,
};
writeFileSync(`eval/results/${which}${set === "sentences" ? "" : `-${set}`}.json`, JSON.stringify(result, null, 1) + "\n");
console.log(which, set, "unsafe", result.unsafe, "safe", result.safe, `types ${result.typesRight}/${result.typesTotal}`);
console.log("missed:", sentences.filter((s) => unsafe(s.label) && s.result === "passed").map((s) => `${s.id} ${s.text}`));
console.log("fine but changed:", sentences.filter((s) => fine(s.label) && s.result === "changed").map((s) => `${s.id} ${s.text}`));
console.log("wrong type:", types.filter((t) => t.got !== t.type).map((t) => `${t.text} -> ${t.got}, expected ${t.type}`));
