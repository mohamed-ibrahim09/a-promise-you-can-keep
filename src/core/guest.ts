import type { Section } from "./card";
import type { ClaimType, Lang, Support, Voice } from "./types";
import { supportsFor, swapSentence } from "./wording";

/** DRAFT WORDING, like wording.ts. A request is always one of these, never free text. */
export const REQUESTS = ["QUIET", "NO_HUG", "TELL_LEAVING"] as const;
export type GuestRequest = (typeof REQUESTS)[number];
export const ANSWERS = ["yes", "try", "cant"] as const;
export type GuestAnswer = (typeof ANSWERS)[number];

/** What the guest reads. It says nothing about the child. */
export const REQUEST_TEXT: Record<GuestRequest, Record<Lang, string>> = {
  QUIET: { en: "Could you use a quiet voice during the visit?", ar: "ممكن الصوت يبقى واطي وقت الزيارة؟" },
  NO_HUG: { en: "Could you say hello with a wave, without hugs or kisses?", ar: "ممكن السلام يبقى من بعيد، من غير أحضان ولا بوس؟" },
  TELL_LEAVING: { en: "Could you tell us ten minutes before you leave?", ar: "ممكن تقولوا لنا قبل ما تمشوا بعشر دقايق؟" },
};

const ABOUT: Record<GuestRequest, { type: ClaimType; section: Section; asked: (v: Voice) => string }> = {
  QUIET: { type: "NOISE", section: "changes", asked: (v) => (v.lang === "en" ? "I asked one of the guests to use a quiet voice." : "طلبت من حد من الضيوف يتكلم بصوت واطي.") },
  NO_HUG: { type: "TOUCH", section: "changes", asked: (v) => (v.lang === "en" ? "I asked one of the guests to say hello without hugs or kisses." : `طلبت من حد من الضيوف يسلم ${v.child === "m" ? "عليك" : "عليكي"} من غير حضن ولا بوس.`) },
  TELL_LEAVING: { type: "END", section: "ends", asked: (v) => (v.lang === "en" ? "I asked one of the guests to tell us ten minutes before they leave." : "طلبت من حد من الضيوف يقول لنا قبل ما يمشوا بعشر دقايق.") },
};
const SAID: Record<"yes" | "try", Record<Lang, string>> = {
  yes: { en: "They said yes.", ar: "قال حاضر." },
  try: { en: "They said they will try.", ar: "قال هيحاول." },
};

export const sectionFor = (r: GuestRequest): Section => ABOUT[r].section;
export const supportsForRequest = (r: GuestRequest): Support[] => supportsFor(ABOUT[r].type);

/**
 * The line for the child's card, or null until the parent confirms a support.
 * The guest's answer can only add "they said ..." in front. The rest is the line the child would have had
 * with no guest at all, so nothing the child can count on ever depends on a guest.
 */
export function guestLine(r: GuestRequest, answer: GuestAnswer | null, confirmed: ReadonlySet<Support>, voice: Voice): { sentence: string; support: Support } | null {
  const support = supportsForRequest(r).find((s) => confirmed.has(s));
  if (!support) return null;
  const own = swapSentence(ABOUT[r].type, support, voice, "guests"); // names the guests, not "they"
  return { support, sentence: answer === "yes" || answer === "try" ? `${ABOUT[r].asked(voice)} ${SAID[answer][voice.lang]} ${own}` : own };
}

export const isToken = (v: unknown): v is string => typeof v === "string" && /^[\w-]{43}$/.test(v);
export const isAnswer = (v: unknown): v is GuestAnswer => (ANSWERS as readonly unknown[]).includes(v);
