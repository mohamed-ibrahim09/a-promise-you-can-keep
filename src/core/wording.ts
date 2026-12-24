import type { ClaimType, Support, Voice } from "./types";

/**
 * DRAFT WORDING. No autism specialist has reviewed these sentences yet.
 * The AI never writes or chooses any of them: this table is the only source.
 */
type Line = (v: Voice, original: string) => string;

const pick = (g: "m" | "f", m: string, f: string) => (g === "m" ? m : f);
const say = (en: string, ar: (v: Voice) => string): Line => (v) => (v.lang === "en" ? en : ar(v));
const dontKnow = (v: Voice) => pick(v.parent, "مش عارف", "مش عارفة");
const trimEnd = (s: string) => s.trim().replace(/[.!؟?،,]+$/u, "");

export const SWAPS: Partial<Record<ClaimType, Partial<Record<Support, Line>>>> = {
  END: {
    ROOM_FREE: say(
      "I don't know when they will leave. You can say goodbye and go to your room whenever you want.",
      (v) => `${dontKnow(v)} هيمشوا إمتى. ${pick(v.child, "تقدر تقول مع السلامة وتروح أوضتك", "تقدري تقولي مع السلامة وتروحي أوضتك")} في أي وقت.`,
    ),
    TELL_CHANGES: say(
      "I don't know when it will end. I will tell you as soon as I know.",
      (v) => `${dontKnow(v)} هتخلص إمتى. أول ما أعرف هقولك.`,
    ),
  },
  NOISE: {
    ROOM_FREE: say(
      "It may be quiet or loud. If it is loud, you can go to your room.",
      (v) => `ممكن الصوت يبقى واطي وممكن يبقى عالي. لو عالي، ${pick(v.child, "تقدر تروح أوضتك", "تقدري تروحي أوضتك")}.`,
    ),
    STEP_OUT: say(
      "It may be quiet or loud. If it is loud, tell me and we will go outside together.",
      (v) => `ممكن الصوت يبقى واطي وممكن يبقى عالي. لو عالي، ${pick(v.child, "قول لي", "قولي لي")} ونطلع بره سوا.`,
    ),
  },
  PAIN: {
    PARENT_THERE: say(
      "It may feel uncomfortable. You can hold my hand.",
      (v) => pick(v.child, "ممكن تحس بحاجة مش مريحة. تقدر تمسك إيدي.", "ممكن تحسي بحاجة مش مريحة. تقدري تمسكي إيدي."),
    ),
  },
  TOUCH: {
    PARENT_THERE: say(
      "Someone may want to hug you. You can say no. I will be next to you.",
      (v) => `ممكن حد يحب يحضنك. من حقك ${pick(v.child, "تقول", "تقولي")} لأ. أنا هبقى جنبك.`,
    ),
  },
  WAIT: {
    PARENT_THERE: say(
      "I don't know how long we will wait. I will stay with you while we wait.",
      (v) => `${dontKnow(v)} هنستنى قد إيه. هفضل ${pick(v.child, "معاك", "معاكي")} وإحنا مستنيين.`,
    ),
  },
  RETURN: {
    TELL_CHANGES: say(
      "I don't know for sure when they will be back. I will tell you as soon as I know.",
      (v) => `${dontKnow(v)} الرجوع هيبقى إمتى بالظبط. أول ما أعرف هقولك.`,
    ),
  },
  CROWD: {
    STEP_OUT: say(
      "There may be a few people or a lot of people. If it is too much, tell me and we will go outside together.",
      (v) => `ممكن يبقى فيه ناس قليلة وممكن ناس كتير. لو كتير ${pick(v.child, "عليك، قول لي", "عليكي، قولي لي")} ونطلع بره سوا.`,
    ),
  },
  LIKING: {
    PARENT_THERE: say(
      "I don't know what other people will like or want to do. You can stay with me.",
      (v) => `${dontKnow(v)} الناس التانية هتحب إيه. ${pick(v.child, "تقدر تفضل", "تقدري تفضلي")} معايا.`,
    ),
  },
  PLAN: {
    TELL_CHANGES: (v, original) => v.lang === "en"
      ? `The plan is: ${trimEnd(original)}. If the plan changes, I will tell you.`
      : `الخطة هي: ${trimEnd(original)}. لو الخطة اتغيرت، هقولك.`,
  },
};

/** Added after a sentence that already says "she said" or "maybe". */
const SUPPORT_LINES: Record<Support, Line> = {
  ROOM_FREE: say("You can go to your room whenever you want.",
    (v) => `${pick(v.child, "تقدر تروح", "تقدري تروحي")} أوضتك في أي وقت.`),
  PARENT_THERE: say("I will be with you.", (v) => `أنا هبقى ${pick(v.child, "معاك", "معاكي")}.`),
  TELL_CHANGES: say("If that changes, I will tell you.", () => "لو ده اتغير، هقولك."),
  STEP_OUT: say("If you want a break, tell me and we will go outside together.",
    (v) => `لو ${pick(v.child, "عايز ترتاح، قول لي", "عايزة ترتاحي، قولي لي")} ونطلع بره سوا.`),
};

/** Asked before any line that leans on the support is shown. */
export const SUPPORT_QUESTIONS: Record<Support, Record<"en" | "ar", string>> = {
  ROOM_FREE: { en: "Is the child's room free the whole time?", ar: "هل أوضة الطفل فاضية طول الوقت؟" },
  PARENT_THERE: { en: "Will you be next to your child the whole time?", ar: "هل هتكون جنب الطفل طول الوقت؟" },
  TELL_CHANGES: { en: "Can you tell your child as soon as something changes?", ar: "هل تقدر تبلّغ الطفل أول ما حاجة تتغير؟" },
  STEP_OUT: { en: "Can you take your child outside at any moment?", ar: "هل تقدر تخرج مع الطفل في أي لحظة؟" },
};

export const supportsFor = (type: ClaimType): Support[] => Object.keys(SWAPS[type] ?? {}) as Support[];

export function swapSentence(type: ClaimType, support: Support, voice: Voice, original: string): string {
  const line = SWAPS[type]?.[support];
  if (!line) throw new Error(`No reviewed wording for ${type}/${support}`);
  return line(voice, original);
}

export const attributedSentence = (original: string, support: Support, voice: Voice) =>
  `${trimEnd(original)}. ${SUPPORT_LINES[support](voice, original)}`;
