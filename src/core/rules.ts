import type { Claim, ClaimType, Decision, Support, Voice } from "./types";
import { attributedSentence, supportsFor, swapSentence } from "./wording";

/** Nobody can promise these, whatever the AI says about who controls them. */
const NEVER_PARENT: ReadonlySet<ClaimType> = new Set(["PAIN", "CROWD", "LIKING"]);

/** Words that show the sentence itself admits it is second-hand or unsure. */
const DOUBT =
  /\b(said|says|told|asked|try|tries|trying|maybe|perhaps|might|usually|sometimes|probably|expects?|hopes?|plans? to|don'?t know|not sure)\b|قال|هحاول|هتحاول|هيحاول|هنحاول|يحاول|تحاول|يمكن|ممكن|غالبا|متوقع|مش عارف|لسه مش/iu;

/** Words that turn doubt back into a promise. These always win over DOUBT. */
const CERTAIN =
  /\b(promis\w*|definitely|certainly|guarantee\w*|for sure|always|so (it|she|he|they) will)\b|وعد|أكيد|اكيد|مضمون|بالتأكيد/iu;

/** The label alone is not trusted: the words have to be in the sentence. */
export const soundsCertain = (text: string) => CERTAIN.test(text);
export const admitsDoubt = (text: string) => DOUBT.test(text) && !soundsCertain(text);

/**
 * The AI labels, this function decides, wording.ts writes.
 * Pure on purpose: same labels and same confirmed supports, same answer.
 */
export function decide(claim: Claim, confirmed: ReadonlySet<Support>, voice: Voice): Decision {
  const { type, certainty, text } = claim;
  if (type === "OTHER" || claim.controller === "unclear") return { kind: "not-checked" };

  const byParent = claim.controller === "parent" && !NEVER_PARENT.has(type);
  if (type === "COMFORT") return byParent ? { kind: "comfort", sentence: text } : { kind: "not-checked" };
  if (byParent && certainty === "flat") return { kind: "keep", sentence: text };

  // From here on the line is uncertain, so it needs something the child can do or count on.
  const options = supportsFor(type);
  const support = options.find((s) => confirmed.has(s));
  if (!support) return { kind: "needs-support", options };

  if (byParent || (certainty !== "flat" && admitsDoubt(text))) {
    return { kind: "attributed", sentence: attributedSentence(text, support, voice), support };
  }
  return { kind: "swap", sentence: swapSentence(type, support, voice, text), support };
}
