import { admitsDoubt } from "../core/rules";
import type { Claim, ClaimType } from "../core/types";

/** "Basic check only": used when the AI is off, down, or over its daily limit. */
const COMFORT =
  /^(i love you|i'?m (here )?with you|i will be (with|next to) you|you don'?t have to|you can (go to your room|say no|hold my hand|stay with me)|بحبك|أنا (معاك|معاكي|جنبك)|مش لازم|(تقدر|تقدري) (تروح|تروحي) أوضتك)/iu;

// Order matters: the first match wins.
const TYPES: [ClaimType, RegExp][] = [
  ["PAIN", /\b(hurt\w*|pain\w*|injections?|needles?|shots?|only looks)\b|حقن|توجع|يوجع|بيوجع/iu],
  ["TOUCH", /\b(hug\w*|kiss\w*|touch\w*)\b|حضن|يبوس|تبوس|يسلم عليك|بالعافية/iu],
  ["WAIT", /\b(wait\w*)\b|نستنى|هندخل للدكتور/iu],
  ["CROWD", /\b(crowd\w*|packed|lots of people)\b|زحمة|ناس كتير/iu],
  ["NOISE", /\b(quiet\w*|loud\w*|nois\w*|shout\w*|yell\w*)\b|صوت|هادي|زعق/iu],
  ["END", /\b(leav\w*|finish\w*|ends?|be over)\b|هيمش|هتمش|هنمش|هيخلص|هتخلص|هتقعد|هيقعد|هنروح/iu],
  ["RETURN", /\b(back|home|returns?)\b|هيرجع|هترجع|ترجع|ييجي|هيبقى هنا/iu],
  ["LIKING", /\b(love|likes?|play with|be nice|be fun)\b|هتحب|هيحب|لطيف|يلعب/iu],
  ["PLAN", /\b(coming|comes?|appointment|visit\w*)\b|جاي|معاد|رايحين/iu],
];
const PARENT = /^(i|we|i'?ll|we'?ll)\b|^(أنا|هنروح|هنمشي|هنخرج|هرجع|هفضل|هكون)/iu;
const SECOND_PART = /\b(and|but|so|if|because)\b|\sو\p{L}{3,}/iu;

const strip = (s: string) =>
  s.trim().replace(/^(i|we)\s+promise\s+(you\s+)?(that\s+)?/iu, "").replace(/^(أوعدك|اوعدك)\s+(إن|ان)?\s*/u, "")
    .replace(/[\s,،]+(i|we) promise$/iu, "").trim();

export function basicClaims(input: string): Claim[] {
  return input.split(/[.!?؟\n]+/u).map(strip).filter(Boolean).map((text): Claim => {
    if (COMFORT.test(text) && !SECOND_PART.test(text)) {
      return { text, type: "COMFORT", controller: "parent", certainty: "flat" };
    }
    const type = TYPES.find(([, re]) => re.test(text))?.[0] ?? "OTHER";
    // Waiting time is set by someone else even when the sentence starts with "we".
    const mine = PARENT.test(text) && type !== "WAIT";
    // Two statements in one line are too much for keywords: say so instead of guessing.
    const controller = mine ? (SECOND_PART.test(text) ? "unclear" : "parent") : "other";
    return { text, type, controller, certainty: admitsDoubt(text) ? "hedged" : "flat" };
  });
}
