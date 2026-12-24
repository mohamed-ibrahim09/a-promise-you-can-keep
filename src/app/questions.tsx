"use client";
import type { Lang, Support } from "@/core/types";
import type { Answers } from "@/core/work";
import { supportQuestion } from "@/core/wording";
import { questions } from "@/texts";
import type { Same } from "@/texts/shape";
import { useSettings } from "./lang";

const OURS = { en: { yes: "Yes", no: "No, or not sure" }, ar: { yes: "أيوه", no: "لأ، أو مش أكيد" } } as const;
export type QuestionsTexts = Same<(typeof OURS)["en"]>;
const T: Readonly<Record<Lang, QuestionsTexts>> = { ...OURS, ...questions };
/** What is true this time. Neither answer is chosen until the parent chooses one. */
export function Questions({ ask, answers, answer }: { ask: readonly Support[]; answers: Answers; answer: (s: Support, yes: boolean) => void }) {
  const { lang, people } = useSettings();
  return ask.map((s) => (
    <fieldset key={s} className="question"><legend>{supportQuestion(s, lang, people.parent)}</legend>
      <button type="button" aria-pressed={answers[s] === true} onClick={() => answer(s, true)}>{T[lang].yes}</button>
      <button type="button" aria-pressed={answers[s] === false} onClick={() => answer(s, false)}>{T[lang].no}</button>
    </fieldset>
  ));
}
