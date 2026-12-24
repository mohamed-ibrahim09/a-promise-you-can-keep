import { lines, words } from "../texts";
import type { LineId } from "../texts/shape";
import { isAdded, type Added } from "./langs";
import type { ClaimType, Gender, Lang, Support, Voice } from "./types";

/**
 * DRAFT WORDING. No autism specialist has reviewed these sentences yet.
 * The AI never writes or chooses any of them: this table is the only source, with the same lines in the other languages in src/texts.
 */
type Line = (v: Voice, original: string) => string;

const pick = (g: "m" | "f", m: string, f: string) => (g === "m" ? m : f);
const added = (id: LineId, lang: Added, v: Voice): string => { const l = lines[lang][id]; return typeof l === "string" ? l : l(v); };
/** One sentence in every language. The id finds it in src/texts. */
export const say = (id: LineId, en: string, ar: (v: Voice) => string) => (v: Voice): string => (isAdded(v.lang) ? added(id, v.lang, v) : v.lang === "en" ? en : ar(v));
const dontKnow = (v: Voice) => pick(v.parent, "مش عارف", "مش عارفة");
const trimEnd = (s: string) => s.trim().replace(/[.!؟?،,。！？，।]+$/u, "");

/** On a card, "they" has no owner. When the parent named the guests, the line names them too. */
const GUESTS = /guest|visitor|ضيوف/iu;
const byGuests = (guests: Line, other: Line): Line => (v, o) => (GUESTS.test(o) || (isAdded(v.lang) && words[v.lang].guests.test(o)) ? guests : other)(v, o);
const goRoom = (v: Voice) => `${pick(v.child, "تقدر تروح", "تقدري تروحي")} أوضتك`;
const tellMe = (v: Voice) => pick(v.child, "قول لي أو شاور لي", "قولي لي أو شاوري لي");

export const SWAPS: Partial<Record<ClaimType, Partial<Record<Support, Line>>>> = {
  END: {
    ROOM_FREE: byGuests(
      say("endGuestsRoom", "I don't know when the guests will leave. You can say goodbye and go to your room whenever you want.",
        (v) => `${dontKnow(v)} الضيوف هيمشوا إمتى. ${pick(v.child, "تقدر تقول مع السلامة وتروح أوضتك", "تقدري تقولي مع السلامة وتروحي أوضتك")} في أي وقت.`),
      // "ده هيخلص" and not "هتخلص": to a boy that also means "when will you finish?"
      say("endRoom", "I don't know when it will end. You can go to your room whenever you want.", (v) => `${dontKnow(v)} ده هيخلص إمتى. ${goRoom(v)} في أي وقت.`),
    ),
    TELL_CHANGES: byGuests(
      say("endGuestsTell", "I don't know when the guests will leave. I will tell you as soon as I know.", (v) => `${dontKnow(v)} الضيوف هيمشوا إمتى. أول ما أعرف هقولك.`),
      say("endTell", "I don't know when it will end. I will tell you as soon as I know.", (v) => `${dontKnow(v)} ده هيخلص إمتى. أول ما أعرف هقولك.`),
    ),
  },
  NOISE: {
    ROOM_FREE: say("noiseRoom", "It may be quiet or loud. If it is too loud for you, you can go to your room.",
      (v) => `ممكن الصوت يبقى واطي وممكن يبقى عالي. لو الصوت عالي ${pick(v.child, "عليك", "عليكي")}، ${goRoom(v)}.`),
    STEP_OUT: say("noiseOut", "It may be quiet or loud. If it is too loud for you, tell me or wave to me, and we will go outside together.",
      (v) => `ممكن الصوت يبقى واطي وممكن يبقى عالي. لو الصوت عالي ${pick(v.child, "عليك", "عليكي")}، ${tellMe(v)} ونطلع بره سوا.`),
  },
  PAIN: {
    // Says "hurt" openly: "uncomfortable" would hide what the child is asking about.
    PARENT_THERE: say("pain", "I don't know if it will hurt. I will be next to you.", (v) => `${dontKnow(v)} ده هيوجع ولا لأ. أنا هبقى جنبك.`),
  },
  TOUCH: {
    PARENT_THERE: say("touch", "Someone may want to hug or kiss you. You can say no. I will be next to you.",
      (v) => `ممكن حد يبقى عايز يحضنك أو يبوسك. من حقك ${pick(v.child, "تقول", "تقولي")} لأ. أنا هبقى جنبك.`),
  },
  WAIT: {
    PARENT_THERE: say("wait", "I don't know how long we will wait. I will stay with you while we wait.",
      (v) => `${dontKnow(v)} هنستنى قد إيه. هفضل ${pick(v.child, "معاك", "معاكي")} وإحنا مستنيين.`),
  },
  RETURN: {
    TELL_CHANGES: say("back", "I don't know what time they will be back. I will tell you as soon as I know.", (v) => `${dontKnow(v)} الرجوع هيبقى الساعة كام. أول ما أعرف هقولك.`),
  },
  CROWD: {
    STEP_OUT: say("crowd", "There may be a few people or a lot of people. If there are too many people for you, tell me or wave to me, and we will go outside together.",
      (v) => `ممكن يبقى فيه ناس قليلين وممكن ناس كتير. لو الناس كتير ${pick(v.child, "عليك", "عليكي")}، ${tellMe(v)} ونطلع بره سوا.`),
  },
  LIKING: {
    PARENT_THERE: say("liking", "I don't know what other people will like or want to do. You can stay with me.",
      (v) => `${dontKnow(v)} الناس التانية هتحب إيه أو هتعوز تعمل إيه. ${pick(v.child, "تقدر تفضل", "تقدري تفضلي")} معايا.`),
  },
  PLAN: {
    TELL_CHANGES: (v, original) => isAdded(v.lang) ? added("plan", v.lang, v).replace("{plan}", () => trimEnd(original)) : v.lang === "en"
      ? `The plan is: ${trimEnd(original)}. If the plan changes, I will tell you.`
      : `الخطة: ${trimEnd(original)}. لو الخطة اتغيرت، هقولك.`,
  },
};

/** Added after a sentence that already says "she said" or "maybe". */
export const SUPPORT_LINES: Record<Support, Line> = {
  ROOM_FREE: say("room", "You can go to your room whenever you want.", (v) => `${goRoom(v)} في أي وقت.`),
  PARENT_THERE: say("there", "I will be with you.", (v) => `أنا هبقى ${pick(v.child, "معاك", "معاكي")}.`),
  TELL_CHANGES: say("tell", "If something changes, I will tell you.", () => "لو حاجة اتغيرت، هقولك."),
  STEP_OUT: say("out", "If you want to go outside, tell me or wave to me, and we will go together.",
    (v) => `لو ${pick(v.child, "عايز تطلع", "عايزة تطلعي")} بره، ${tellMe(v)} ونطلع سوا.`),
};

/** Asked before any line that leans on the support is shown. Each one asks for exactly what the line promises. */
export function supportQuestion(s: Support, lang: Lang, parent: Gender): string {
  const ar = (m: string, f: string) => pick(parent, m, f);
  if (isAdded(lang)) return added(({ ROOM_FREE: "askRoom", PARENT_THERE: "askThere", TELL_CHANGES: "askTell", STEP_OUT: "askOut" } as const)[s], lang, { lang, parent, child: "m" });
  switch (s) {
    case "ROOM_FREE": return lang === "en" ? "Is your child's room free the whole time, and can they go there whenever they want?" : "أوضة الطفل فاضية طول الوقت، ومسموح يروحها في أي وقت؟";
    case "PARENT_THERE": return lang === "en" ? "Will you be next to your child the whole time?" : `${ar("هتبقى", "هتبقي")} جنب الطفل طول الوقت؟`;
    case "TELL_CHANGES": return lang === "en" ? "Can you tell your child as soon as you know, and as soon as something changes?" : ar("تقدر تقول للطفل أول ما تعرف، وأول ما حاجة تتغير؟", "تقدري تقولي للطفل أول ما تعرفي، وأول ما حاجة تتغير؟");
    case "STEP_OUT": return lang === "en" ? "Can you take your child outside as soon as they ask?" : ar("تقدر تاخد الطفل وتطلعوا بره أول ما يطلب؟", "تقدري تاخدي الطفل وتطلعوا بره أول ما يطلب؟");
  }
}

/** Lines only a parent can give. Tapping one is the parent saying it is true this time. */
export const STARTERS: readonly { section: "stays" | "choice"; line: (v: Voice) => string }[] = [
  { section: "stays", line: say("dinner", "Dinner is at the same time as every day.", () => "العشا في معاده زي كل يوم.") },
  { section: "stays", line: say("bed", "Your bed and your toys stay where they are.", () => "سريرك ولعبك في مكانهم.") },
  { section: "choice", line: say("hello", "You don't have to say hello.", (v) => `مش لازم ${pick(v.child, "تسلم", "تسلمي")} على حد.`) },
  { section: "choice", line: say("noHugs", "You can say no to hugs.", (v) => `من حقك ${pick(v.child, "تقول", "تقولي")} لأ لو حد عايز يحضنك.`) },
];

export const supportsFor = (type: ClaimType): Support[] => Object.keys(SWAPS[type] ?? {}) as Support[];

export function swapSentence(type: ClaimType, support: Support, voice: Voice, original: string): string {
  const line = SWAPS[type]?.[support];
  if (!line) throw new Error(`No reviewed wording for ${type}/${support}`);
  return line(voice, original);
}

/** A reported hug still leaves the child the right to say no. Only Arabic and English keep a reported line, so only they need this. */
const sayNo = (v: Voice) => (v.lang === "en" ? "You can say no to hugs and kisses." : `لو حد عايز يحضنك أو يبوسك، من حقك ${pick(v.child, "تقول", "تقولي")} لأ.`);
export const attributedSentence = (type: ClaimType, original: string, support: Support, voice: Voice) =>
  [`${trimEnd(original)}.`, ...(type === "TOUCH" ? [sayNo(voice)] : []), SUPPORT_LINES[support](voice, original)].join(" ");
