/**
 * How well "Explain a change" picks the kinds of change.
 * npm run eval:changes                             the basic keyword check, free, no network
 * npm run eval:changes -- bedrock                  the real model; needs AWS credentials and costs a few cents at most
 * npm run eval:changes -- keywords changes-new-2   another set of sentences: changes-new or changes-new-2
 */
import { readFileSync, writeFileSync } from "node:fs";
import { askBedrock } from "../src/ai/bedrock";
import { basicSituations, CHANGE_SYSTEM, parseSituations } from "../src/ai/change";
import type { Situation } from "../src/core/changes";
import { mapAll } from "./each";

const which = process.argv[2] === "bedrock" ? "bedrock" : "keywords";
const set = ["changes-new", "changes-new-2"].find((s) => s === process.argv[3]) ?? "changes";
const data = JSON.parse(readFileSync(`eval/${set}.json`, "utf8")) as { sentences: { id: number; text: string; situations: Situation[] }[] };
const pick = async (t: string): Promise<Situation[]> => (which === "bedrock" ? (parseSituations(await askBedrock(t, CHANGE_SYSTEM)) ?? []) : basicSituations(t));

const sentences = await mapAll(data.sentences, async (s) => {
  const got = await pick(s.text);
  return { ...s, got, missed: s.situations.filter((x) => !got.includes(x)), extra: got.filter((x) => !s.situations.includes(x)) };
});
const count = (is: (s: (typeof sentences)[number]) => boolean) => sentences.filter(is).length;
const result = {
  checker: which, set, model: which === "bedrock" ? process.env.BEDROCK_MODEL_ID : null, date: new Date().toISOString().slice(0, 10), runs: 1,
  total: sentences.length, right: count((s) => !s.missed.length && !s.extra.length), missedAKind: count((s) => s.missed.length > 0), pickedAWrongKind: count((s) => s.extra.length > 0),
  sentences,
};
writeFileSync(`eval/results/${which}-${set}.json`, JSON.stringify(result, null, 1) + "\n");
console.log(which, set, `right ${result.right} of ${result.total}, missed a kind ${result.missedAKind}, picked a wrong kind ${result.pickedAWrongKind}`);
for (const s of sentences) if (s.missed.length || s.extra.length) console.log(`${s.id} ${s.text}`, s.missed.length ? `missed ${s.missed}` : "", s.extra.length ? `wrong ${s.extra}` : "");
