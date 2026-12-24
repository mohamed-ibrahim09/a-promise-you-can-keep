import type { Mode } from "../ai/label";
import { SECTIONS, type Card, type Section } from "./card";
import { parseLines } from "./saved";
import { SUPPORT_LINES, swapSentence } from "./wording";
import { SUPPORTS, type ClaimType, type Gender, type Lang, type Support, type Voice } from "./types";

/** Kinds of change a parent can prepare a child for. The AI may only pick from this list. */
export const SITUATIONS = [
  "NOT_GOING", "NEW_PLACE", "VISITORS", "PERSON_AWAY", "NEW_PERSON", "TIME_MOVED", "CANCELLED", "APPOINTMENT",
] as const;
export type Situation = (typeof SITUATIONS)[number];
export const MAX_SITUATIONS = 3;

export const SITUATION_NAMES: Record<Situation, Record<Lang, string>> = {
  NOT_GOING: { en: "Not going to a usual place", ar: "مش هنروح مكان متعودين عليه" },
  NEW_PLACE: { en: "Going somewhere different", ar: "هنروح مكان مختلف" },
  VISITORS: { en: "People are visiting", ar: "ناس جاية تزورنا" },
  PERSON_AWAY: { en: "Someone will be away", ar: "حد مش هيبقى موجود" },
  NEW_PERSON: { en: "Someone new", ar: "حد جديد" },
  TIME_MOVED: { en: "A different time", ar: "المعاد اتغير" },
  CANCELLED: { en: "A plan is cancelled", ar: "خطة اتلغت" },
  APPOINTMENT: { en: "Doctor, dentist or haircut", ar: "دكتور أو أسنان أو حلاقة" },
};

/**
 * DRAFT WORDING. No autism specialist has reviewed these sentences yet.
 * The AI never writes any of them. A line that promises something names the support it leans on.
 */
export interface ChangeLine { section: Section; need: Support | null; say: (v: Voice) => string }

const pick = (g: Gender, m: string, f: string) => (g === "m" ? m : f);
const line = (section: Section, need: Support | null, en: string, ar: (v: Voice) => string): ChangeLine =>
  ({ section, need, say: (v) => (v.lang === "en" ? en : ar(v)) });
const dontKnow = (v: Voice) => pick(v.parent, "مش عارف", "مش عارفة");

/** Lines the promise check already has are reused, so the app says one thing one way. */
const checked = (section: Section, type: ClaimType, need: Support, about = ""): ChangeLine => ({ section, need, say: (v) => swapSentence(type, need, v, about) });
const support = (section: Section, need: Support): ChangeLine => ({ section, need, say: (v) => SUPPORT_LINES[need](v, "") });
const WITH_YOU = support("stays", "PARENT_THERE");
const BREAK = support("choice", "STEP_OUT");
const FEELINGS = line("choice", null, "It is okay not to like this change. You can tell me or show me.",
  (v) => `عادي لو التغيير ده مش ${pick(v.child, "عاجبك. تقدر تقول لي أو توريني", "عاجبك. تقدري تقولي لي أو توريني")}.`);

export const CHANGE_LINES: Record<Situation, readonly ChangeLine[]> = {
  NOT_GOING: [
    line("changes", null, "There is a place we usually go. This time we are not going there.", () => "فيه مكان متعودين نروحه. المرة دي مش هنروحه."),
    line("ends", "TELL_CHANGES", "As soon as I know when we will go again, I will tell you.", () => "أول ما أعرف هنروح تاني إمتى، هقولك."),
  ],
  NEW_PLACE: [
    line("changes", null, "We are going somewhere different this time. Some things there may not be the same.",
      () => "المرة دي هنروح مكان مختلف. ممكن حاجات هناك متبقاش زي اللي متعودين عليه."),
    WITH_YOU,
    line("ends", "TELL_CHANGES", "I don't know exactly when we will leave. I will tell you as soon as I know.",
      (v) => `${dontKnow(v)} هنمشي إمتى بالظبط. أول ما أعرف هقولك.`),
    BREAK,
  ],
  VISITORS: [
    line("changes", null, "People are coming to our home. It may be quiet or loud.",
      () => "فيه ناس جاية عندنا البيت. ممكن الصوت يبقى واطي وممكن يبقى عالي."),
    checked("ends", "END", "TELL_CHANGES", "guests"),
    line("choice", null, "You can say hello, or wave, or do neither.",
      (v) => pick(v.child, "ممكن تسلم، أو تشاور بإيدك، أو متعملش ولا واحدة.", "ممكن تسلمي، أو تشاوري بإيدك، أو متعمليش ولا واحدة.")),
    support("choice", "ROOM_FREE"),
  ],
  PERSON_AWAY: [
    line("changes", null, "Someone you are used to will not be there this time.",
      (v) => `فيه حد ${pick(v.child, "إنت متعود", "إنتي متعودة")} عليه مش هيبقى موجود المرة دي.`),
    WITH_YOU,
    checked("ends", "RETURN", "TELL_CHANGES"),
  ],
  NEW_PERSON: [
    line("changes", null, "There will be someone new. You may not know them yet.",
      (v) => `هيبقى فيه حد جديد. ممكن ${pick(v.child, "متكونش تعرفه", "متكونيش تعرفيه")} لسه.`),
    WITH_YOU,
    line("choice", null, "You don't have to talk to them right away.",
      (v) => `مش لازم ${pick(v.child, "تتكلم", "تتكلمي")} معاه على طول.`),
  ],
  TIME_MOVED: [
    line("changes", null, "This will be at a different time from usual.", () => "ده هيبقى في معاد غير المعاد اللي متعودين عليه."),
    line("ends", "TELL_CHANGES", "If the time changes again, I will tell you.", () => "لو المعاد اتغير تاني، هقولك."),
  ],
  CANCELLED: [
    line("changes", null, "We had a plan. Now it is not happening.", () => "كان عندنا خطة. دلوقتي مش هتحصل."),
    line("changes", null, "It is not because of something you did.",
      (v) => `ده مش بسبب حاجة ${pick(v.child, "إنت عملتها", "إنتي عملتيها")}.`),
    line("ends", "TELL_CHANGES", "If we make a new plan, I will tell you.", () => "لو عملنا خطة جديدة، هقولك."),
  ],
  APPOINTMENT: [
    checked("changes", "PAIN", "PARENT_THERE"),
    checked("ends", "WAIT", "PARENT_THERE"),
    line("choice", "PARENT_THERE", "You can hold my hand.", (v) => `${pick(v.child, "تقدر تمسك", "تقدري تمسكي")} إيدي.`),
  ],
};

/** The lines for these situations, each once, with the child's feelings always included. */
export function linesFor(situations: readonly Situation[]): ChangeLine[] {
  if (!situations.length) return [];
  return [...new Set([...situations.flatMap((s) => CHANGE_LINES[s]), FEELINGS])];
}

/** What to ask the parent before the lines that lean on it can be shown. */
export const supportsAsked = (lines: readonly ChangeLine[]): Support[] =>
  SUPPORTS.filter((s) => lines.some((l) => l.need === s));

/** What a parent has done so far on the change page. The cards are worked out from it, never stored twice. */
export interface ChangeWork {
  text: string;
  mode: Mode;
  /** The parent can pick more than the AI may. */
  kinds: Situation[];
  answers: Partial<Record<Support, boolean>>;
  /** Both go by the offered sentence, so a different sentence starts fresh. */
  edits: Record<string, string>;
  removed: string[];
  /** Lines the parent wrote, or took from the starters. A starter follows who speaks and who listens. */
  own: { section: Section; line: string; starter?: number }[];
  /** What the child saw last. */
  shown: Card | null;
}
export const newChange = (text: string, mode: Mode, kinds: Situation[]): ChangeWork => ({ text, mode, kinds, answers: {}, edits: {}, removed: [], own: [], shown: null });

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const listOf = (v: unknown, allowed?: readonly string[]): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string" && (!allowed || allowed.includes(x)));
const isOwn = (o: unknown) => isRecord(o) && listOf([o.section], SECTIONS) && typeof o.line === "string" && o.line.trim() !== "" && (o.starter === undefined || Number.isInteger(o.starter));
/** Read back from this tab's own storage, so it is checked like any outside input. */
export function parseChangeWork(raw: string | null): ChangeWork | null {
  let v: unknown;
  try { v = JSON.parse(raw ?? "null"); } catch { return null; }
  if (!isRecord(v) || typeof v.text !== "string" || !v.text.trim() || !["example", "ai", "basic"].includes(String(v.mode))) return null;
  if (!listOf(v.kinds, SITUATIONS) || !listOf(v.removed) || !isRecord(v.edits) || !listOf(Object.values(v.edits)) || !isRecord(v.answers)) return null;
  if (!listOf(Object.keys(v.answers), SUPPORTS) || !Object.values(v.answers).every((a) => typeof a === "boolean")) return null;
  if (!Array.isArray(v.own) || !v.own.every(isOwn)) return null;
  let shown: Card | null = null;
  if (v.shown !== null) {
    const lines = isRecord(v.shown) ? parseLines(v.shown.lines) : null;
    if (!isRecord(v.shown) || !lines || !Number.isInteger(v.shown.version)) return null;
    shown = { version: v.shown.version as number, lines, shownAt: typeof v.shown.shownAt === "string" ? v.shown.shownAt : null, opening: null };
  }
  return { text: v.text, mode: v.mode as Mode, kinds: v.kinds as Situation[], answers: v.answers as ChangeWork["answers"], edits: v.edits as Record<string, string>, removed: v.removed, own: v.own as ChangeWork["own"], shown };
}
