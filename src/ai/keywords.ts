import { admitsDoubt, COMFORT, hasSecond, hidesClaim, namesOthers, plain, speaksForSelf, VOUCH } from "../core/rules";
import { isAdded } from "../core/langs";
import type { Claim, ClaimType, Lang } from "../core/types";
import { claimsByWords } from "../core/words";

// Order matters: the first match wins.
const TYPES: [ClaimType, RegExp][] = [
  ["PAIN", /\b(hurt\w*|pain(ful|less)?|injections?|needles?|(a|the)( \w+)? shot|shots|only looks)\b|حقن|(?<!\p{L})(ال)?ابره(?!\p{L})|توجع|يوجع/iu],
  ["TOUCH", /\b(hug(s|ged|ging)?|kiss\w*|touch\w*)\b|حضن|يبوس|تبوس|يلمس|تلمس|يسلم عليك|بالعافيه/iu],
  ["WAIT", /\b(wait|waits|waiting)\b|[نت]ستن[يا]|هندخل/iu],
  ["CROWD", /\b(crowd\w*|(be|is|get) packed|lots of people|few people)\b|زحمه|ناس كتير/iu],
  ["NOISE", /\b(quiet\w*|loud\w*|nois\w*|shout\w*|yell(s|ed|ing)?)\b|صوت|(?<!عمو |خالو |استاذ )هادي|زعق|دوشه/iu],
  ["END", /\b(leave|leaving|leaves(?! are)|finish\w*|ends?|be over|be gone)\b|[هح][يتن]مش[يو]|هيخلص|هتخلص|هتقعد|هيقعد|هنروح/iu],
  ["RETURN", /\b(back|home|returns?)\b|يرجع|ترجع|هرجع|راجع|ييجي|هيبقي هنا/iu],
  ["LIKING", /\b((will|'ll|gonna|going to) (love|like)|likes? you|play with|be nice|be fun)\b|هتحب|هيحب|لطيف|يلعب/iu],
  ["PLAN", /\b(coming|comes?|appointment|visit\w*)\b|جاي|معاد|رايحين/iu],
];
/** The only noise a parent decides is their own voice. */
const OWN_VOICE = /^(i|we)('ll| will| won't)( not)? (be quiet|shout|yell|whisper)/iu;

const strip = (s: string) =>
  s.trim().replace(/^(i|we)\s+promise(\s+you)?[\s,]+(that\s+)?/iu, "").replace(/^(أوعدك|اوعدك)\s+(إن|ان)?\s*/u, "")
    .replace(/[\s,،]+(i|we) promise$/iu, "").trim();

/** "I'll bring your headphones": the parent does it alone, and it says nothing about anyone else. */
const OWN_PLAN =
  /^(i|we)('ll| will|'m going to| am going to|'re going to|'m| am) (bring|bringing|pack|packing|put|show|buy|buying|only buying|set|get you|take you|make (you|us)(?! (like|love|happy|feel|calm|enjoy|laugh|sleep))|read|call you|text you|write|keep|hold|pick you up|give you|play|cook|stay)\b|^(انا )?ه(حط|جيب|وري|شتري|عمل|ظبط|اخد|كتب|قول|حكي|كلم|لعب|قعد|بعت|شغل)/iu;
/** The parent's own actions. Any other "I ..." line is not checked, because keywords cannot tell who it is about. */
const OWN =
  /^(i|we)('ll| will| won't| can| am| are|'m|'re| not| never| always| going to| try to| be)* (leave|leaving|go|going|come|coming|back|home|return|finish|hug|kiss|make you|be quiet|shout|yell|whisper)\b|^(انا |احنا )?(مش )?ه(نروح|نمشي|نخرج|نطلع|نرجع|رجع|مشي|فضل|كون|حضن)/iu;
const ownAction = (p: string) => {
  const m = OWN.exec(p.replace(VOUCH, ""));
  return !!m && !hidesClaim(p, p.replace(VOUCH, "").slice(m[0].length));
};
/** Topics that turn a comforting line into a claim. "You don't have to hug" is a right, so TOUCH is not here. */
const typeOf = (p: string): ClaimType => TYPES.find(([, re]) => re.test(p))?.[0] ?? "OTHER";
const topicIn = (rest: string) =>
  TYPES.some(([type, re]) => type !== "TOUCH" && re.test(rest.replace(/\b(during|for|while you (get|have)) (the|your) \p{L}+/giu, "")));

/** Where one statement can end and the next begin. The Arabic "and" is written onto the next word. */
const JOIN = /\s*[,،;؛]\s*(?:(?:and|but)\s+|و(?=\p{L}))?|\s+(?:and|but|بس)\s+|\s+و(?=(?:مش|ما|هي|هو|هم|محدش|مفيش|ه|هت|هي|هن)\p{L}*\s)/iu;
/** In English the second part needs its own subject, or "we will leave and come back" would lose its "we". */
const STANDS_ALONE = /^(?:\p{L}+\s+){0,2}\p{L}+(?:'ll|'s|'re|'m)?\s+(?:will|won't|is|are|isn't|aren't|can|can't|don't|doesn't|leaves?|comes?|said|says)\b|^(?:i'll|we'll|i'm|we're|it's|it'll|she'll|he'll|they'll|she's|he's|they're)\b|\p{Script=Arabic}/iu;

/** Two promises in one sentence become two claims, but only when each part clearly says something of its own. */
function parts(text: string): string[] {
  if (/^(if|when|لو|لما)\s/iu.test(plain(text))) return [text];
  const list = text.split(new RegExp(JOIN, "giu")).map((s) => strip(s)).filter(Boolean);
  const clear = (s: string, i: number) => {
    const p = plain(s);
    return (i === 0 || STANDS_ALONE.test(p)) && (COMFORT.test(p) || typeOf(p) !== "OTHER");
  };
  return list.length > 1 && list.every(clear) ? list : [text];
}

const TOUCHES = TYPES.find(([type]) => type === "TOUCH")![1];
/** "Basic check only": used when the AI is off, down, or over its daily limit. */
export function basicClaims(input: string, lang: Lang = "en"): Claim[] {
  if (isAdded(lang)) return claimsByWords(input, lang); // everything above reads Arabic and English
  // "6.30" is one time, not two sentences.
  return [...input.matchAll(/((?:[^.!?؟\n]|\.(?=\p{Nd}))+)([.!?؟]*)/gu)].map((m) => ({ text: strip(m[1]!), asks: /[?؟]/u.test(m[2]!) }))
    .filter((p) => p.text).flatMap((p) => (p.asks ? [p] : parts(p.text).map((text) => ({ text, asks: false })))).map(({ text, asks }): Claim => {
      const p = plain(text), second = hasSecond(text);
      const other: Claim = { text, type: "OTHER", controller: "unclear", certainty: "flat" };
      if (asks) return other; // a question promises nothing, and we cannot tell more
      const kind = COMFORT.exec(p);
      const rest = kind ? p.slice(kind[0].length) : "";
      if (kind && !hidesClaim(p, rest) && !topicIn(rest)) return { text, type: "COMFORT", controller: "parent", certainty: "flat" };
      if (/^(if|when|لو|لما)\s/iu.test(p)) return other;
      if (OWN_PLAN.test(p) && !namesOthers(p) && !hidesClaim(p) && !admitsDoubt(text) && !topicIn(p.replace(OWN_PLAN, "")) && !TOUCHES.test(p)) return { text, type: "PLAN", controller: "parent", certainty: "flat" };
      const type = typeOf(p);
      if (kind && (type === "PLAN" || speaksForSelf(text))) return other;
      // Waiting time is set by someone else even when the sentence starts with "we".
      const self = speaksForSelf(text) && type !== "WAIT" && type !== "PAIN";
      const mine = ownAction(p) && (type !== "NOISE" || OWN_VOICE.test(p));
      const doubt = admitsDoubt(text);
      const controller = (type === "PLAN" && second) || (self && !mine && !doubt) ? "unclear" : self && mine ? "parent" : "other";
      return { text, type, controller, certainty: admitsDoubt(text) ? "hedged" : "flat" };
    });
}
