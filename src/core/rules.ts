import { isAdded } from "./langs";
import type { Claim, ClaimType, Decision, Support, Voice } from "./types";
import { attributedSentence, supportsFor, swapSentence } from "./wording";
import { decideByWords } from "./words";

/** For matching only: phone quotes, vowel marks and the usual Arabic spelling variants. Never shown. */
export const plain = (s: string) => s.replace(/[\u2018\u2019]/gu, "'").replace(/[\u064B-\u0652\u0670\u0640]/gu, "")
  .replace(/[أإآ]/gu, "ا").replace(/ى/gu, "ي").replace(/ة/gu, "ه");

/** A second statement in the same line: the first one's "maybe" or "I" does not cover it. */
const SECOND =
  /[,،;؛:]\s*\p{L}|\b(and|but|because)\b|\bso (it|she|he|they|nobody|nothing|the)\b|\sو(?!اطي|ربع|نص|تلت)\p{L}{3,}|\sو(مش|ما|هي|هو|هم)(?!\p{L})|\sبس\s+\p{L}/iu;
/** Words that make a claim about the world or put a condition on a right. */
const HIDDEN =
  /\b(won't|will not|is not|isn't|nobody|no one|nothing|every(one|body|thing)|unless|until|only)\b|(?<!\p{L})(محدش|مفيش|مش|كل حاجه|الا)(?!\p{L})/iu;
/** "You can trust the doctor" sounds like a permission and is a promise. */
const RELY = /\b(trust|count on|rely|be sure|bet|expect|relax|stop worrying|believe)\b|(?<!\p{L})ت(عتمد|طمن|ثق|تاكد|صدق|رتاح)/iu;
const OTHERS =
  /\b(guests?|visitors?|doctor|dentist|nurse|barber|teacher|dad|daddy|mom|mum|mommy|mummy|grandm?a|grandpa|auntie?|uncle|cousins?|brother|sister|neighbou?rs?|babysitter|everyone|they|them|him|her)\b|(?<!\p{L})[وبل]?(ال)?(ضيوف|دكتوره?|بابا|ماما|تيت[اه]|جدو|خالو|خالتو|عمو|عمتو|ميس|قرايب\p{L}*|جيران|ناس)(?!\p{L})/iu;
export const namesOthers = (p: string) => OTHERS.test(p);
const PERMISSION = /^(you can|you don't (have|need) to|you're allowed to|it's (ok|okay|fine|all right) to|تقدري? |مش لازم|من حقك|براحتك|ينفع )/iu;
/** "If you want" leaves the choice with the child, so it is not a condition on a right. */
const CHILD_DECIDES = /\bif you (want|like)( to)?\b|(?<!\p{L})لو (مش )?(عايزه?|عاوزه?|حبيتي?|تحبي?)(?!\p{L})/giu;
/** "We will leave when the guests leave" hangs on the guests. "After dinner" does not. */
const HANGS = /\b(if|when|once|until|as soon as)\b|(?<!\p{L})(لو|لما|اول ما|لحد ما)(?!\p{L})/iu;
const WITH_OTHERS = new RegExp(`(\\bwith|(?<!\\p{L})مع) (the |your |my )?(${OTHERS.source})`, "iu");
const CONDITION = /\b(if|when|after|once|before)\b|(?<!\p{L})(لو|لما|بعد|اول ما|قبل)(?!\p{L})/iu;

const freely = (s: string) => plain(s).replace(CHILD_DECIDES, "");
/** A plan is read back to the child, so nothing about pain, noise, touch, crowds or leaving may ride in as one. */
const NOT_A_PLAN = /\b(won't|hurts?|pain\w*|quiet|loud|shout\w*|yell\w*|hug\w*|kiss\w*|crowded|leaves?|leaving)\b|وجع|هادي|زعق|حضن|يبوس|زحمه|[يته]مش[يو]|مش ه/iu;
export const hasSecond = (text: string) => SECOND.test(plain(text));
/** `rest` is what follows the comforting words. */
export const hidesClaim = (text: string, rest = text) =>
  hasSecond(text) || RELY.test(plain(text)) || HIDDEN.test(freely(rest)) || (PERMISSION.test(plain(text)) && CONDITION.test(freely(rest)));

export const VOUCH =
  /^((i|we)( really| pinky| can| do|'ll| will|'m| am|'re| are)* (promise|swear|guarantee|bet|know|think|guess|believe|sure|certain|positive|make sure|heard|hear|see|tell|told|said)( you)?|انا (اوعدك|بوعدك|وعدتك|قلتلك|متاكده?|عارفه?|واثقه?|ضامنه?|شايفه?))[\s,،]*(that\s+|ان\s+)?/iu;
const SELF = /^(i|we)\b|^(انا|احنا)(?!\p{L})|^(مش )?ه(نروح|نمشي|نخرج|نطلع|نرجع|رجع|مشي|فضل|كون|بقي|حضن|ستنا|قول|حط|جيب|وري|شتري|عمل|ظبط|اخد|كتب|حكي|كلم|لعب|قعد|بعت|شغل)/iu;
/** "I" or "we" does the thing. "I'm sure the guests..." does not count. */
export const speaksForSelf = (text: string) => SELF.test(plain(text).trim().replace(VOUCH, ""));

/** Love, being there, and permissions only a parent gives. */
export const COMFORT =
  /^((i|we)( will)?( always)? love you(?!\w)|(mommy|mummy|mom|mum|daddy|dad) loves you|i'?m (right )?(here )?with you|i'?m (so |very )?proud of you|(mommy|mummy|mom|mum|daddy|dad)('s| is) (so |very )?proud of you|i'?m not (upset|angry|cross|mad) with you|(i will|i'll) (always )?(be with|be next to|stay next to|stay with|hug|wait for|hold your hand)( you)?|you don'?t (have|need) to|you'?re allowed to|you can|it'?s (ok|okay|fine|all right) to|(انا )?بحبك|(ماما|بابا) بيحبك|(ماما|بابا) بتحبك|(انا |هفضل )(معاك|معاكي|جنبك)|هحضنك|هستناكي?|(انا )?فخوره? بيكي?|(انا )?مش زعلانه? منكي?|مش لازم|من حقك|براحتك|ينفع|تقدري? )/iu;

/** Nobody can promise these, whatever the AI says about who controls them. */
export const NEVER_PARENT: ReadonlySet<ClaimType> = new Set(["PAIN", "CROWD", "LIKING"]);

/** Words that show the sentence itself admits it is second-hand or unsure. */
const DOUBT =
  /(?<!\b(i|we)( already)? )\b(said|told|asked)\b|\b(?<!\b(won't|not|never|don't) )(try|tries|trying)\b|\b(says|maybe|perhaps|might|usually|sometimes|probably|expects?|hopes?|plans? to|don'?t know|not sure|i think|i guess)\b|(?<!\p{L})[وف]?قال|(?<!مش )(هحاول|هتحاول|هيحاول|هنحاول)|(?<!\p{L})(?<!مش )[وف]?(يمكن|ممكن)(?!\p{L})|غالبا|متوقع|مش عارف|معرفش|لسه مش/iu;

/** Words that turn doubt back into a promise. These always win over DOUBT. */
const CERTAIN =
  /\b(promis\w*|definitely|certainly|guarantee\w*|for sure|always|so (it|she|he|they) will|swears?|no way)\b|100\s*%|وعد|اكيد|مضمون|بالتاكيد|والله|ميه في الميه/iu;

export const soundsCertain = (text: string) => CERTAIN.test(plain(text));

/** The label alone is not trusted: the words have to be in the sentence. */
export const admitsDoubt = (text: string) => DOUBT.test(plain(text)) && !soundsCertain(text) && !hasSecond(text);

/**
 * The AI labels, this function decides, wording.ts writes.
 * Pure on purpose: same labels and same confirmed supports, same answer.
 * Everything above reads Arabic and English. The other languages have shorter lists, in words.ts.
 */
export function decide(claim: Claim, confirmed: ReadonlySet<Support>, voice: Voice): Decision {
  if (isAdded(voice.lang)) return decideByWords(claim, confirmed, voice, voice.lang);
  const { type, certainty, text } = claim;
  if (type === "OTHER" || claim.controller === "unclear") return { kind: "not-checked" };

  const byParent = claim.controller === "parent" && !NEVER_PARENT.has(type);
  const mine = byParent && speaksForSelf(text) && !hasSecond(text);
  if (type === "COMFORT") return byParent && COMFORT.test(plain(text).trim()) && !hidesClaim(text, text.replace(/^\s*(مش لازم|(أنا |انا )?مش زعلان[هة]?)/u, "")) ? { kind: "comfort", sentence: text } : { kind: "not-checked" };
  if (type === "PLAN" && (hasSecond(text) || (!mine && NOT_A_PLAN.test(plain(text))))) return { kind: "not-checked" };
  if (mine && certainty === "flat" && (HANGS.test(plain(text)) || WITH_OTHERS.test(plain(text)))) return { kind: "not-checked" };
  if (mine && certainty === "flat" && !DOUBT.test(plain(text))) return { kind: "keep", sentence: text };

  // From here on the line is uncertain, so it needs something the child can do or count on.
  const options = supportsFor(type);
  const support = options.find((s) => confirmed.has(s));
  if (!support) return { kind: "needs-support", options };

  if (admitsDoubt(text) && (mine || certainty !== "flat")) {
    return { kind: "attributed", sentence: attributedSentence(type, text, support, voice), support };
  }
  return { kind: "swap", sentence: swapSentence(type, support, voice, text), support };
}
