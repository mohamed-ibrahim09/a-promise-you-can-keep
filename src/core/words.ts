import { words } from "../texts";
import { END, START } from "../texts/match";
import type { Words } from "../texts/shape";
import type { Situation } from "./changes";
import type { Added } from "./langs";
import type { Claim, ClaimType, Decision, Support, Voice } from "./types";
import { supportsFor, swapSentence } from "./wording";

/**
 * The check in the languages added after Arabic and English. It knows a few risky words in each, and a short list of whole sentences
 * that are fine. It never keeps anything else as it is: what it does not know, the parent is asked about.
 */

/** For matching only, never shown. Turkish has a lower case of its own. */
const low = (s: string, lang: Added) => s.normalize("NFC").replace(/[\u2018\u2019]/gu, "'").toLocaleLowerCase(lang).trim();
/** For reading the parent's own text, which can have a phone's curly quotes. */
const typed = (source: string) => source.replaceAll("'", "['\u2018\u2019]");
/** Chinese writes no spaces, so its words have no edges to look for. */
const edges = (lang: Added) => (lang === "zh" ? ["", ""] : [START, END]) as [string, string];
/** Not the ":" in 9:00, or the "," in 1,5. */
const PAUSE = "(?:[;؛،，；、]|[,:：](?!\\p{Nd}))";
const between = (lang: Added) => {
  const { join } = words[lang];
  return new RegExp(lang === "zh" ? `${PAUSE}\\s*(?:${join})?|${join}` : `\\s*${PAUSE}\\s*(?:(?:${join})\\s+)?|\\s+(?:${join})\\s+`, "iu");
};
/** "9.30" is one time, not two sentences. */
const SENTENCE = /((?:[^.!?。！？।\n]|\.(?=\p{Nd}))+)([.!?。！？।]*)/gu;

const is = (source: string, p: string) => new RegExp(`^(?:${source})$`, "iu").test(p.replace(/^[\s\p{P}]+|[\s\p{P}]+$/gu, ""));
const isFine = (p: string, w: Words) => is(w.love, p) || is(w.may, p);
/** Something the child may do or refuse, and not love. */
export const isRight = (text: string, lang: Added) => is(words[lang].may, low(text, lang));
const kindOf = (p: string, w: Words) => w.kinds.find(([, re]) => re.test(p))?.[0];
/** Not up to the speaker, even in a sentence that starts with "we". */
const NOT_OURS: ReadonlySet<ClaimType> = new Set(["PAIN", "CROWD", "LIKING", "WAIT"]);
/** The sentence admits it is not sure, or says who said it. */
export const soundsUnsure = (text: string, lang: Added) => words[lang].doubt.test(low(text, lang));

/** Words around a promise that say nothing of their own. */
export function fillerIn(lang: Added): RegExp {
  const w = words[lang], [a, z] = edges(lang);
  return new RegExp(`${a}(?:${typed(w.promise)}|(?:${w.join})${z})`, "giu");
}
function strip(s: string, w: Words) {
  const p = typed(w.promise);
  return s.replace(/^[\s\p{P}]+/u, "").replace(new RegExp(`^(?:${p})[\\s,:，：]*`, "iu"), "").replace(new RegExp(`[\\s,，]+(?:${p})$`, "iu"), "").trim();
}

export function claimsByWords(input: string, lang: Added): Claim[] {
  const w = words[lang];
  const claim = (text: string): Claim => {
    const p = low(text, lang), type = kindOf(p, w);
    if (isFine(p, w)) return { text, type: "COMFORT", controller: "parent", certainty: "flat" };
    if (!type || (w.self.test(p.replace(w.unsure, "").replace(/^[\s\p{P}]+|[\s\p{P}]+$/gu, "")) && !NOT_OURS.has(type))) return { text, type: "OTHER", controller: "unclear", certainty: "flat" };
    return { text, type, controller: "other", certainty: w.doubt.test(p) ? "hedged" : "flat" };
  };
  return [...input.matchAll(SENTENCE)].flatMap((m): Claim[] => {
    const text = strip(m[1]!, w);
    if (!text) return [];
    if (/[?？]/u.test(m[2]!)) return [{ text, type: "OTHER", controller: "unclear", certainty: "flat" }]; // a question promises nothing
    const whole = claim(text);
    if (whole.type === "COMFORT") return [whole]; // "you can say no to hugs and kisses" is one thing
    // Two promises in one sentence become two claims, but only when each part says something we know.
    const parts = text.split(between(lang)).map((s) => strip(s, w)).filter(Boolean).map(claim);
    return parts.length > 1 && parts.every((c) => c.type !== "OTHER") ? parts : [whole];
  });
}

/** Like decide() in rules.ts, for these languages. The label alone is not trusted here either. */
export function decideByWords({ type, controller, text }: Claim, confirmed: ReadonlySet<Support>, voice: Voice, lang: Added): Decision {
  const w = words[lang], p = low(text, lang);
  if (type === "OTHER" || controller === "unclear") return { kind: "not-checked" };
  if (type === "COMFORT") return isFine(p, w) ? { kind: "comfort", sentence: text } : { kind: "not-checked" };
  // In Arabic and English a parent's own promise is kept after many looks at its words. Here the parent is asked instead.
  if (controller === "parent") return { kind: "not-checked" };
  // A plan is read back to the child, so nothing risky may ride in as one.
  if (type === "PLAN" && ((kindOf(p, w) ?? "PLAN") !== "PLAN" || p.split(between(lang)).length > 1)) return { kind: "not-checked" };
  const options = supportsFor(type), support = options.find((s) => confirmed.has(s));
  return support ? { kind: "swap", sentence: swapSentence(type, support, voice, text), support } : { kind: "needs-support", options };
}

const sentences = (text: string, lang: Added) => [...low(text, lang).matchAll(SENTENCE)].map((m) => m[1]!.trim());
export function situationsByWords(text: string, lang: Added): Situation[] {
  const { changes } = words[lang], all = Object.keys(changes) as Situation[];
  // What is cancelled in one statement does not touch the next.
  return sentences(text, lang).flatMap((s) => s.split(between(lang))).flatMap((p) => (changes.CANCELLED.test(p) ? ["CANCELLED" as const] : all.filter((s) => changes[s].test(p))));
}
/** Whether "The plan is: ..." can hold these words: nothing in them that no plan decides, and nobody else's leaving. */
export function isPlainPlan(text: string, lang: Added): boolean {
  const w = words[lang];
  return !new RegExp(w.promise, "iu").test(low(text, lang)) && sentences(text, lang).every((s) =>
    w.kinds.every(([kind, re]) => kind === "PLAN" || kind === "RETURN" || (kind === "END" && w.self.test(s)) || !re.test(s)));
}
