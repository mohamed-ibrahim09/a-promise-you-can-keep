import { isAdded } from "./langs";
import type { Claim, Lang } from "./types";
import { fillerIn } from "./words";

export type Segment = { kind: "claim"; claim: Claim } | { kind: "unchecked"; text: string };

/** Joining words and "I promise" carry no claim of their own. */
const FILLER =
  /\b(i|we)\s+promise(\s+(you|that))*\b|\b(and|but|so|then|that|ok|okay|well)\b|(?<!\p{L})(أوعدك|اوعدك|وعد|إن|ان|و|بس|طيب|يعني)(?!\p{L})/giu;

const BREAK = /\.(?!\d)|[!?؟。！？।\n]/gu;

function find(text: string, phrase: string, taken: [number, number][]): number {
  // Turkish "İ" gets longer in lower case, and then places no longer match. The words are compared as they are.
  const same = text.toLowerCase().length === text.length;
  const hay = same ? text.toLowerCase() : text;
  const needle = same ? phrase.toLowerCase() : phrase;
  if (!needle.trim()) return -1;
  for (let at = hay.indexOf(needle); at >= 0; at = hay.indexOf(needle, at + 1)) {
    if (!taken.some(([a, b]) => at < b && at + needle.length > a)) return at;
  }
  return -1;
}

/** Everything the parent typed comes back: as a claim, or marked "not checked". */
export function checkCoverage(text: string, claims: readonly Claim[], lang: Lang = "en"): Segment[] {
  const filler = isAdded(lang) ? fillerIn(lang) : FILLER;
  const taken: [number, number][] = [];
  const placed: { at: number; claim: Claim }[] = [];
  for (const claim of claims) {
    const at = find(text, claim.text, taken);
    if (at < 0) {
      // Two labels fight over the same words: trust neither.
      const clash = placed.find((p) => p.claim.text.toLowerCase().includes(claim.text.toLowerCase()) || claim.text.toLowerCase().includes(p.claim.text.toLowerCase()));
      if (clash && (clash.claim.type !== claim.type || clash.claim.controller !== claim.controller)) clash.claim = { ...clash.claim, controller: "unclear" };
      continue;
    }
    taken.push([at, at + claim.text.length]);
    placed.push({ at, claim });
  }
  placed.sort((a, b) => a.at - b.at);

  // A claim cut out of a sentence may have lost its "not" or "maybe": then the whole sentence is not checked.
  const cut = ({ at, claim }: { at: number; claim: Claim }) => {
    const start = Math.max(...[...text.slice(0, at).matchAll(BREAK)].map((m) => m.index + m[0].length), 0);
    const next = text.slice(at + claim.text.length).search(BREAK);
    const end = next < 0 ? text.length : at + claim.text.length + next;
    let left = "", from = start;
    for (const [a, b] of [...taken].sort((x, y) => x[0] - y[0])) if (b > start && a < end) { left += " " + text.slice(from, Math.max(from, a)); from = b; }
    left += " " + text.slice(from, end);
    return /[\p{L}\p{N}]/u.test(left.replace(filler, " "));
  };
  const whole = placed.filter((p) => !cut(p));
  const out: Segment[] = [];
  const gap = (from: number, to: number) => {
    const rest = text.slice(from, to).replace(/^[\s\p{P}]+/u, "").trimEnd();
    if (/[\p{L}\p{N}]/u.test(rest.replace(filler, " "))) out.push({ kind: "unchecked", text: rest });
  };
  let cursor = 0;
  for (const { at, claim } of whole) {
    gap(cursor, at);
    out.push({ kind: "claim", claim });
    cursor = at + claim.text.length;
  }
  gap(cursor, text.length);
  return out;
}
