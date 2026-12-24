import type { Claim } from "./types";

export type Segment = { kind: "claim"; claim: Claim } | { kind: "unchecked"; text: string };

/** Joining words and "I promise" carry no claim of their own. */
const FILLER =
  /\b(i|we)\s+promise(\s+(you|that))*\b|\b(and|but|so|then|that|ok|okay|well)\b|(?<!\p{L})(أوعدك|اوعدك|وعد|إن|ان|و|بس|طيب|يعني)(?!\p{L})/giu;

function find(text: string, phrase: string, taken: [number, number][]): number {
  const hay = text.toLowerCase();
  const needle = phrase.toLowerCase();
  if (!needle.trim() || hay.length !== text.length) return -1;
  for (let at = hay.indexOf(needle); at >= 0; at = hay.indexOf(needle, at + 1)) {
    if (!taken.some(([a, b]) => at < b && at + needle.length > a)) return at;
  }
  return -1;
}

/** Everything the parent typed comes back: as a claim, or marked "not checked". */
export function checkCoverage(text: string, claims: readonly Claim[]): Segment[] {
  const taken: [number, number][] = [];
  const placed: { at: number; claim: Claim }[] = [];
  for (const claim of claims) {
    const at = find(text, claim.text, taken);
    if (at < 0) continue;
    taken.push([at, at + claim.text.length]);
    placed.push({ at, claim });
  }
  placed.sort((a, b) => a.at - b.at);

  const out: Segment[] = [];
  const gap = (from: number, to: number) => {
    const rest = text.slice(from, to).replace(/^[\s\p{P}]+/u, "").trimEnd();
    if (/[\p{L}\p{N}]/u.test(rest.replace(FILLER, " "))) out.push({ kind: "unchecked", text: rest });
  };
  let cursor = 0;
  for (const { at, claim } of placed) {
    gap(cursor, at);
    out.push({ kind: "claim", claim });
    cursor = at + claim.text.length;
  }
  gap(cursor, text.length);
  return out;
}
