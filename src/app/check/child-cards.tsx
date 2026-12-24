"use client";
import { useEffect, useRef, useState } from "react";
import { SECTIONS, type Card, type Section } from "@/core/card";
import { useLang } from "../shell";

const T = {
  en: { head: { changes: "What changes", stays: "What stays", ends: "When it ends", choice: "Your choice" }, read: "Read aloud", back: "Back", next: "Next", close: "Close the cards", of: "of", draft: "Draft wording. Adults only for now." },
  ar: { head: { changes: "إيه اللي هيتغير", stays: "إيه اللي زي ما هو", ends: "هتخلص إمتى", choice: "اختيارك" }, read: "اقرا بصوت", back: "اللي قبلها", next: "اللي بعدها", close: "اقفلي الكروت", of: "من", draft: "الكلام مسودة. للكبار بس دلوقتي." },
} as const;

/** One plain picture per section: a door opening, a house, a clock, a raised hand. */
const PICTURES: Record<Section, string> = {
  changes: "M22 88V14h46v74M22 14l30 10v74L22 88M44 56v6M12 88h76",
  stays: "M12 50 50 16l38 34M22 42v46h56V42M42 88V62h16v26",
  ends: "M50 12a38 38 0 1 1 0 76 38 38 0 0 1 0-76M50 28v22l16 10",
  choice: "M34 88 20 60c-3-7 6-11 10-5l6 9V26c0-8 11-8 11 0v24-32c0-8 11-8 11 0v32-26c0-8 11-8 11 0v30-14c0-8 11-8 11 0v26c0 12-6 22-14 22Z",
};

export function ChildCards({ card, onClose }: { card: Card; onClose: () => void }) {
  const lang = useLang();
  const t = T[lang];
  const pages = SECTIONS.flatMap((s) => card.lines[s].map((line) => ({ section: s, line })));
  const [i, setI] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const page = pages[i]!;

  useEffect(() => { heading.current?.focus(); return () => window.speechSynthesis?.cancel(); }, [i]);
  function read() {
    const u = new SpeechSynthesisUtterance(page.line);
    u.lang = /[\u0600-\u06FF]/.test(page.line) ? "ar-EG" : "en-US";
    u.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }
  return (
    <div className="card">
      <p className="draft">{t.draft}</p>
      <h1 ref={heading} tabIndex={-1}>{t.head[page.section]}</h1>
      <svg viewBox="0 0 100 100" aria-hidden="true"><path d={PICTURES[page.section]} /></svg>
      <p className="sentence" dir="auto">{page.line}</p>
      <button type="button" onClick={read}>{t.read}</button>
      <div className="turn">
        <button type="button" disabled={i === 0} onClick={() => setI(i - 1)}>{t.back}</button>
        <span>{i + 1} {t.of} {pages.length}</span>
        <button type="button" disabled={i === pages.length - 1} onClick={() => setI(i + 1)}>{t.next}</button>
      </div>
      <button type="button" className="quiet" onClick={onClose}>{t.close}</button>
    </div>
  );
}
