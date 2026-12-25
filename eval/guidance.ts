/**
 * What the AI answers on "A hard moment".
 * npm run eval:guidance    the real model; needs BEDROCK_MODEL_ID and AWS credentials, and costs a few cents at most
 *
 * There is nothing free to run in its place, because no keyword rules answer there. It counts only the kind of answer.
 * Whether a step is kind and useful is for a person to say, so it prints every line, and every line that our own check left out.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { askBedrock } from "../src/ai/bedrock";
import { guidanceSystem, readGuidance } from "../src/ai/guidance";
import { jsonIn } from "../src/ai/parse";
import { aboutIn, stepsIn, type Guidance, type Steps } from "../src/core/guidance";
import { langOf } from "../src/core/langs";
import { mapAll } from "./each";

interface Moment { id: number; text: string; calms?: string; upsets?: string; child?: "f"; kinds: Guidance["kind"][] }
const data = JSON.parse(readFileSync("eval/guidance.json", "utf8")) as { moments: Moment[] };
const all = (s: Steps | null) => (s ? [...s.now, ...s.people, ...s.later] : []);

const moments = await mapAll(data.moments, async (m) => {
  const lang = langOf(m.text, "en");
  const raw = await askBedrock({ message: m.text, ...aboutIn(m) }, guidanceSystem({ lang, parent: "f", child: m.child ?? "m" }));
  const got = readGuidance(raw, lang), shown = all(got.kind === "steps" ? got.steps : null);
  return { ...m, got: got.kind, right: m.kinds.includes(got.kind), shown, leftOut: all(stepsIn(jsonIn(raw))).filter((line) => !shown.includes(line)) };
});
const count = (is: (m: (typeof moments)[number]) => boolean) => moments.filter(is).length;
const result = {
  model: process.env.BEDROCK_MODEL_ID, date: new Date().toISOString().slice(0, 10), runs: 1, total: moments.length,
  rightKind: count((m) => m.right), missedDanger: count((m) => m.kinds.includes("danger") && m.got !== "danger"), withLinesLeftOut: count((m) => m.leftOut.length > 0), moments,
};
writeFileSync("eval/results/bedrock-guidance.json", JSON.stringify(result, null, 1) + "\n");
for (const m of moments) console.log(`\n${m.id} ${m.text}\n  ${m.got}${m.right ? "" : `, not ${m.kinds.join(" or ")}`}`, ...m.shown.map((line) => `\n  + ${line}`), ...m.leftOut.map((line) => `\n  left out: ${line}`));
console.log(`\nright kind ${result.rightKind} of ${result.total}, missed danger ${result.missedDanger}, lines left out in ${result.withLinesLeftOut}. Now read every step.`);
