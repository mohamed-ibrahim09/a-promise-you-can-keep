import { basicClaims } from "../ai/keywords";
import type { Section } from "./card";
import { checkCoverage, type Segment } from "./coverage";
import { isAdded, langOf } from "./langs";
import { decide, plain } from "./rules";
import type { EditableLine } from "./saved";
import type { Claim, Decision, Gender, Lang, Support, Voice } from "./types";
import { STARTERS } from "./wording";
import { isRight } from "./words";

export { langOf };

export type Answers = Partial<Record<Support, boolean>>;
export type Who = "me" | "other" | "nobody";
/** What a parent has done so far on the check page. Lines are worked out from it, never stored twice. */
export interface Pick { words: string | null; need: Support | null }
export interface Work {
  text: string;
  /** The language of the text, and so of the card. */
  lang: Lang;
  claims: Claim[];
  answers: Answers;
  /** Chosen offers by position. `words` is the parent's own wording, or null for ours. It belongs to the support it was chosen with. */
  picks: Record<number, Pick>;
  /** For text we could not check: who the parent says decides it. */
  who: Record<number, Who>;
  /** Lines the parent wrote, or took from the starters. A starter follows who speaks and who listens. */
  own: { section: Section; line: string; starter?: number }[];
  /** Lines already on the card when the parent checked something else. */
  kept: EditableLine[];
}
export const newWork = (text: string, claims: Claim[], lang: Lang = langOf(text)): Work => ({ text, lang, claims, answers: {}, picks: {}, who: {}, own: [], kept: [] });
export const yes = (a: Answers): ReadonlySet<Support> => new Set((Object.keys(a) as Support[]).filter((s) => a[s]));

const PERMISSION = /^(you (can|don't (have|need) to)|you're allowed to|it's (ok|okay|fine|all right) to|تقدري? |مش لازم|من حقك|براحتك|ينفع )/iu;
/** Only what the parent keeps can be under "What stays", and only a permission is "Your choice". */
export function sectionOf(c: Claim, d: Decision, lang: Lang): Section {
  if (c.type === "COMFORT") return (isAdded(lang) ? isRight(c.text, lang) : PERMISSION.test(plain(c.text))) ? "choice" : "stays";
  return c.type === "END" && d.kind !== "attributed" ? "ends" : "changes";
}

type People = { parent: Gender; child: Gender };
export interface Item { segment: Segment; said: string; decision: Decision; offered: string | null; line: string | null; chosen: boolean; /** Chosen before, but what it needed is no longer true. */ dropped: boolean }
export function itemsOf(w: Work, people: People): Item[] {
  const voice: Voice = { lang: w.lang, ...people }, confirmed = yes(w.answers);
  return checkCoverage(w.text, w.claims, w.lang).map((segment, i): Item => {
    const said = segment.kind === "claim" ? segment.claim.text : segment.text;
    const pick = w.picks[i], holds = !pick?.need || confirmed.has(pick.need);
    // A line in use keeps its support while that is still true, whatever else becomes true.
    const using = pick?.need && holds ? new Set([pick.need]) : confirmed;
    const decision: Decision = segment.kind === "claim" ? decide(segment.claim, using, voice) : { kind: "not-checked" };
    const offered = "sentence" in decision ? decision.sentence : decision.kind === "not-checked" && w.who[i] === "me" ? said : null;
    const chosen = offered !== null && !!pick && holds;
    return { segment, said, decision, offered, chosen, dropped: !!pick && !holds, line: chosen ? (pick.words ?? offered) : null };
  });
}

/** The lines for the cards. A line whose support is no longer confirmed is not in it. */
export function linesOf(w: Work, items: readonly Item[], people: People): EditableLine[] {
  const picked = items.flatMap((it): EditableLine[] => !it.line?.trim() ? [] : [{
    line: it.line, need: "support" in it.decision ? it.decision.support : null,
    section: it.segment.kind === "claim" && it.decision.kind !== "not-checked" ? sectionOf(it.segment.claim, it.decision, w.lang) : "changes",
  }]);
  const own = w.own.map((o) => ({ section: o.section, need: null, line: STARTERS[o.starter ?? -1]?.line({ lang: w.lang, ...people }) ?? o.line }));
  return [...w.kept, ...picked, ...own];
}

/** A line of the parent's own is not checked, but it is not waved through either. */
export const soundsLikeSomeoneElses = (line: string, lang: Lang = langOf(line)) =>
  checkCoverage(line, basicClaims(line, lang), lang).some((s) => s.kind === "claim" && decide(s.claim, new Set(), { lang, parent: "f", child: "m" }).kind === "needs-support");
