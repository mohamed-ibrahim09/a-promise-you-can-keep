import type { Section } from "./card";
import { SUPPORTS, type Gender, type Lang, type Support, type Voice } from "./types";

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

const WITH_YOU = line("stays", "PARENT_THERE", "I will be with you.", (v) => `أنا هبقى ${pick(v.child, "معاك", "معاكي")}.`);
const BREAK = line("choice", "STEP_OUT", "If you want a break, tell me and we will go outside together.",
  (v) => `لو ${pick(v.child, "عايز ترتاح، قول لي", "عايزة ترتاحي، قولي لي")} ونطلع بره سوا.`);
const FEELINGS = line("choice", null, "It is okay not to like this change. You can tell me or show me.",
  (v) => `عادي لو التغيير ده مش ${pick(v.child, "عاجبك. تقدر تقول لي أو توريني", "عاجبك. تقدري تقولي لي أو توريني")}.`);

export const CHANGE_LINES: Record<Situation, readonly ChangeLine[]> = {
  NOT_GOING: [
    line("changes", null, "We usually go there. This time we are not going.", () => "إحنا متعودين نروح هناك. المرة دي مش هنروح."),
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
    line("ends", "TELL_CHANGES", "I don't know when they will leave. I will tell you as soon as I know.",
      (v) => `${dontKnow(v)} هيمشوا إمتى. أول ما أعرف هقولك.`),
    line("choice", null, "You can say hello, or wave, or do neither.",
      (v) => pick(v.child, "ممكن تسلم، أو تشاور بإيدك، أو متعملش ولا واحدة.", "ممكن تسلمي، أو تشاوري بإيدك، أو متعمليش ولا واحدة.")),
    line("choice", "ROOM_FREE", "You can go to your room whenever you want.",
      (v) => `${pick(v.child, "تقدر تروح", "تقدري تروحي")} أوضتك في أي وقت.`),
  ],
  PERSON_AWAY: [
    line("changes", null, "Someone you are used to will not be there this time.",
      (v) => `فيه حد ${pick(v.child, "إنت متعود", "إنتي متعودة")} عليه مش هيبقى موجود المرة دي.`),
    WITH_YOU,
    line("ends", "TELL_CHANGES", "I don't know for sure when they will be back. I will tell you as soon as I know.",
      (v) => `${dontKnow(v)} الرجوع هيبقى إمتى بالظبط. أول ما أعرف هقولك.`),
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
    line("changes", null, "Some of it may feel uncomfortable.", (v) => `ممكن ${pick(v.child, "تحس", "تحسي")} بحاجة مش مريحة.`),
    WITH_YOU,
    line("ends", "PARENT_THERE", "I don't know how long we will wait. I will stay with you while we wait.",
      (v) => `${dontKnow(v)} هنستنى قد إيه. هفضل ${pick(v.child, "معاك", "معاكي")} وإحنا مستنيين.`),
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
