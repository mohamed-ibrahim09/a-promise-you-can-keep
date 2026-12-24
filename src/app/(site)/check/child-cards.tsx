"use client";
import { useEffect, useRef, useState } from "react";
import { SECTIONS, type Card, type Section } from "@/core/card";
import { dirOf, isAdded, LOCALES } from "@/core/langs";
import type { Lang } from "@/core/types";
import { childCards, heads } from "@/texts";
import type { Same } from "@/texts/shape";
import { langOf, useLang } from "../../lang";

export type Heads = Readonly<Record<Section, string>>;
export const HEADS: Record<Lang, Heads> = {
  en: { changes: "What changes", stays: "What stays", ends: "When it ends", choice: "Your choice" },
  // "في الآخر" and not "هتخلص إمتى": to a boy that also means "when will you finish?"
  ar: { changes: "إيه اللي ممكن يتغير", stays: "إيه اللي زي ما هو", ends: "في الآخر", choice: "اختيارك" },
  ...heads,
};
const OURS = {
  en: { changed: "This changed", old: "What I said before", now: "What I say now", same: "Still the same", read: "Listen", stop: "Stop", noVoice: "This device cannot read aloud. Read it together.", back: "Back", next: "Next", done: "Finished", close: "Close the card", of: "of", draft: "Draft wording. Adults only for now." },
  ar: { changed: "ده اتغير", old: "اللي قلته قبل كده", now: "اللي بقوله دلوقتي", same: "لسه زي ما هو", read: "تشغيل الصوت", stop: "إيقاف", noVoice: "الجهاز ده مفيهوش صوت عربي. اقروها سوا.", back: "اللي قبلها", next: "اللي بعدها", done: "خلصنا", close: "قفل الكارت", of: "من", draft: "الكلام مسودة. للكبار بس دلوقتي." },
} as const;
export type ChildCardsTexts = Same<(typeof OURS)["en"]>;
const T: Readonly<Record<Lang, ChildCardsTexts>> = { ...OURS, ...childCards };

/** One plain picture per section. The clock has no hands on purpose: a child could read them as the answer. */
export function Picture({ of }: { of: Section }) {
  return (
    <svg className="picture" viewBox="0 0 100 100" aria-hidden="true">
      {of === "changes" && <><path className="glow" d="M24 88V16h42v72Z" /><path d="M24 88V16h42v72M24 16l26 10v70L24 88M42 58v7M10 88h14M66 88h24" /></>}
      {of === "stays" && <><path d="M22 44v44h56V44M12 50 50 16l38 34" /><path className="glow" d="M40 56h20v20H40Z" /><path d="M40 56h20v20H40ZM50 56v20M40 66h20" /></>}
      {of === "ends" && <><circle className="glow" cx="50" cy="50" r="37" /><circle cx="50" cy="50" r="37" /><path d="M50 19v7M50 74v7M19 50h7M74 50h7" /></>}
      {of === "choice" && <path className="hand" d="M34 88 20 60c-3-7 6-11 10-5l6 9V26c0-8 11-8 11 0v24-32c0-8 11-8 11 0v32-26c0-8 11-8 11 0v30-14c0-8 11-8 11 0v26c0 12-6 22-14 22Z" />}
    </svg>
  );
}

/** Each sentence on its own row, but on one page: "I don't know" is never left alone without what the child can do. */
export const Sentences = ({ line }: { line: string }) => line.split(/(?<=[.!?؟।])\s+|(?<=[。！？])\s*(?=.)/u).map((s, i) => <span key={i}>{s}</span>);

/** Only a voice in the line's own language. An English voice reading Arabic is noise, and Edge gives no error for it. */
function useVoice(lang: Lang) {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null | undefined>(undefined);
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth || typeof SpeechSynthesisUtterance === "undefined") return setVoice(null);
    const speaks = (tag: string) => synth.getVoices().find((v) => v.lang.replace("_", "-").toLowerCase().startsWith(tag.toLowerCase()));
    // Cantonese is "zh" too, so the voice that fits our text best is looked for first.
    const look = () => setVoice((isAdded(lang) ? speaks(LOCALES[lang]) : undefined) ?? speaks(lang) ?? null);
    look();
    synth.addEventListener?.("voiceschanged", look);
    return () => synth.removeEventListener?.("voiceschanged", look);
  }, [lang]);
  return voice;
}

type Page = { head: string; picture: Section; line: string; old?: readonly string[] };

export function ChildCards({ card, onClose }: { card: Card; onClose: () => void }) {
  const lang = langOf(SECTIONS.flatMap((s) => card.lines[s]).join(" "), useLang());
  const t = T[lang];
  const { opening } = card;
  // A new version opens with what is different, then what is not. Together they are the whole card.
  const pages: Page[] = opening && (opening.changed.length || opening.removed.length)
    ? [
        { head: t.changed, picture: "changes", line: opening.changed.join(" "), old: opening.removed },
        ...SECTIONS.flatMap((s) => card.lines[s].filter((l) => opening.same.includes(l)).map((line): Page => ({ head: t.same, picture: s, line }))),
      ]
    : SECTIONS.flatMap((s) => card.lines[s].map((line): Page => ({ head: HEADS[lang][s], picture: s, line })));
  const [i, setI] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const page = pages[Math.min(i, pages.length - 1)]!;
  const last = i >= pages.length - 1;
  const voice = useVoice(lang);

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
    return () => { window.speechSynthesis?.cancel(); setSpeaking(false); };
  }, [i]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  function read() {
    if (!voice) return;
    window.speechSynthesis.cancel();
    if (speaking) return setSpeaking(false);
    const u = new SpeechSynthesisUtterance(page.line);
    u.voice = voice; u.lang = voice.lang; u.rate = 0.9;
    u.onend = u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  }
  return (
    <div className="card" lang={lang} dir={dirOf(lang)}>
      <p className="draft">{t.draft}</p>
      <div className="face">
        <h1 ref={heading} tabIndex={-1} aria-describedby="card-line card-count">{page.head}</h1>
        <Picture of={page.picture} />
        {!!page.old?.length && <div className="old"><p>{t.old}</p>{page.old.map((l) => <s key={l}>{l}</s>)}</div>}
        {page.old && page.line && <p>{t.now}</p>}
        <p className="sentence" id="card-line" lang={langOf(page.line, lang)} dir="auto"><Sentences line={page.line} /></p>
        {page.line && (voice === null ? <p className="draft">{t.noVoice}</p>
          : <button type="button" className="listen" onClick={read}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={speaking ? "M7 7h10v10H7Z" : "M4 9v6h4l5 4V5L8 9ZM16.5 9a4.5 4.5 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"} /></svg>
              {speaking ? t.stop : t.read}
            </button>)}
      </div>
      <div className="turn">
        {i > 0 && <button type="button" onClick={() => setI(i - 1)}>{t.back}</button>}
        <span id="card-count" className={pages.length > 1 ? "" : "unseen"}>{i + 1} {t.of} {pages.length}</span>
        <button type="button" className="main" onClick={() => (last ? onClose() : setI(i + 1))}>{last ? t.done : t.next}</button>
      </div>
      {!last && <button type="button" className="quiet" onClick={onClose}>{t.close}</button>}
    </div>
  );
}
