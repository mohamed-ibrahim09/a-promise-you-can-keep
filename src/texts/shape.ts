import type { Claim, ClaimType, Voice } from "../core/types";
import type { GuestRequest } from "../core/guest";
import type { Situation } from "../core/changes";
import type { AsksTexts } from "../app/(site)/cards/asks";
import type { CardsTexts } from "../app/(site)/cards/cards";
import type { SignInTexts } from "../app/(site)/cards/sign-in";
import type { ChangeTexts } from "../app/(site)/change/change";
import type { AddLineTexts } from "../app/(site)/check/add-line";
import type { CheckerTexts } from "../app/(site)/check/checker";
import type { ChildCardsTexts, Heads } from "../app/(site)/check/child-cards";
import type { EveningsTexts } from "../app/(site)/evenings";
import type { EvidenceTexts } from "../app/(site)/evidence/evidence";
import type { GuidanceTexts } from "../app/(site)/guidance/guidance";
import type { MedicineTexts } from "../app/(site)/medicine/medicine";
import type { ShellTexts } from "../app/(site)/shell";
import type { GuestTexts } from "../app/guest/guest";
import type { PeopleTexts } from "../app/lang";
import type { MissingTexts } from "../app/not-found";
import type { QuestionsTexts } from "../app/questions";

/** The same table in another language: every key, and every number a sentence needs. */
export type Same<T> = T extends string ? string : T extends (...a: infer A) => unknown ? (...a: A) => string : { readonly [K in keyof T]: Same<T[K]> };

/** One sentence, or a choice of forms where it changes with who speaks and who listens. */
export type Said = string | ((v: Voice) => string);
/** Every sentence a child may hear, and the four questions that decide which. The English and Arabic are in src/core, next to the rules that pick them. */
export type LineId =
  | "endGuestsRoom" | "endRoom" | "endGuestsTell" | "endTell" | "noiseRoom" | "noiseOut" | "pain" | "touch" | "wait" | "back" | "crowd" | "liking"
  /** Holds "{plan}", where the parent's own words go. */
  | "plan"
  | "room" | "there" | "tell" | "out"
  | "askRoom" | "askThere" | "askTell" | "askOut"
  | "dinner" | "bed" | "hello" | "noHugs"
  | "feelings" | "notGoing" | "goAgain" | "newPlace" | "leaveWhen" | "visitors" | "helloWave" | "away" | "newPerson" | "noTalk" | "newTime" | "timeAgain" | "cancelled" | "notYou" | "newPlan" | "hand"
  | "askedQuiet" | "askedNoHug" | "askedLeaving" | "saidYes" | "saidTry";

/**
 * What the basic check knows in a language. It is far less than in Arabic or English, so it never says a promise is fine
 * unless the whole sentence is on a short list. Anything else it either knows as risky, or asks the parent about.
 */
export interface Words {
  /** "I promise that", "I am sure that". Taken off, so that what is left is the promise itself. */
  promise: string;
  /** Words that join two statements. */
  join: string;
  /** Risky kinds, by their words. The first that matches wins. */
  kinds: readonly (readonly [ClaimType, RegExp])[];
  /** The speaker does it. Words cannot tell if that is really up to them, so the parent is asked. */
  self: RegExp;
  /** The sentence itself says it is not sure, or who said it. */
  doubt: RegExp;
  /** "I don't know when", "I hope that". Set aside before asking whether the speaker does it: what follows is about someone else. */
  unsure: RegExp;
  guests: RegExp;
  /** Whole sentences that are fine as they are: love and being there, and what the child may do. */
  love: string;
  may: string;
  changes: Readonly<Record<Situation, RegExp>>;
}

export interface Texts {
  lines: Readonly<Record<LineId, Said>>;
  situations: Readonly<Record<Situation, string>>;
  requests: Readonly<Record<GuestRequest, string>>;
  words: Words;
  examples: readonly { text: string; claims: Claim[] }[];
  changeExamples: readonly { text: string; situations: Situation[] }[];
  heads: Heads;
  shell: ShellTexts; evenings: EveningsTexts; people: PeopleTexts; questions: QuestionsTexts; missing: MissingTexts;
  checker: CheckerTexts; childCards: ChildCardsTexts; addLine: AddLineTexts; change: ChangeTexts; guidance: GuidanceTexts;
  cards: CardsTexts; asks: AsksTexts; signIn: SignInTexts; medicine: MedicineTexts; guest: GuestTexts; evidence: EvidenceTexts;
}
