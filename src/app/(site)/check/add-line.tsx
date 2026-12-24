"use client";
import { useId, useState, type FormEvent } from "react";
import { SECTIONS, type Section } from "@/core/card";
import { langOf, soundsLikeSomeoneElses } from "@/core/work";
import type { Lang } from "@/core/types";
import { STARTERS } from "@/core/wording";
import { addLine } from "@/texts";
import type { Same } from "@/texts/shape";
import { useSettings } from "../../lang";
import { HEADS } from "./child-cards";

const OURS = {
  en: { title: "Add what is sure this time", starters: "Tap only what is true. These come from you, so they depend on nobody else.", write: "Write a line of your own", where: "Where does it go?", line: "Your line", note: "Your own words are not checked.",
    add: "Add this line", warn: "This sounds like something other people decide. Check it as a promise first, or reword it.", anyway: "Add it anyway", cancel: "Cancel" },
  ar: { title: "إضافة اللي أكيد المرة دي", starters: "المهم الجملة تبقى حقيقية. الجمل دي منك، فمش متوقفة على حد تاني.", write: "كتابة جملة من عندك", where: "مكانها فين؟", line: "الجملة", note: "الكلام اللي من عندك ما بنراجعوش.",
    add: "إضافة الجملة", warn: "الجملة دي شكلها حاجة ناس تانية بتقررها. الأحسن تتراجع كوعد الأول، أو الكلام يتغير.", anyway: "إضافتها برضه", cancel: "إلغاء" },
} as const;
export type AddLineTexts = Same<(typeof OURS)["en"]>;
const T: Readonly<Record<Lang, AddLineTexts>> = { ...OURS, ...addLine };

/** Lines only the parent can give: what stays, and what the child may choose. */
export function AddLine({ has, onAdd, lineLang, onPending }: { has: readonly string[]; onAdd: (section: Section, line: string, starter?: number) => void; /** The language of the card, so one card is in one language. */ lineLang: Lang; onPending?: (typed: boolean) => void }) {
  const { lang, people } = useSettings();
  const t = T[lang], id = useId();
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<Section>("stays");
  const [line, setLine] = useState("");
  const [warned, setWarned] = useState(false);
  const starters = STARTERS.map((s, n) => ({ n, section: s.section, line: s.line({ lang: lineLang, ...people }) })).filter((s) => !has.includes(s.line));

  function add(e: FormEvent) {
    e.preventDefault();
    if (!line.trim()) return;
    if (!warned && soundsLikeSomeoneElses(line, langOf(line, lineLang))) return setWarned(true);
    onAdd(section, line.trim()); shut();
  }
  function shut() { setLine(""); setWarned(false); setOpen(false); onPending?.(false); }
  return (
    <div className="adding">
      <h3>{t.title}</h3>
      {starters.length > 0 && <><p>{t.starters}</p>
        <ul className="chips">{starters.map((s) => <li key={s.line}><button type="button" lang={lineLang} dir="auto" onClick={() => onAdd(s.section, s.line, s.n)}><span aria-hidden="true">+</span> {s.line}</button></li>)}</ul></>}
      {!open ? <button type="button" className="quiet" onClick={() => setOpen(true)}>{t.write}</button> : (
        <form onSubmit={add} className="own">
          <label htmlFor={`${id}l`}>{t.line}</label>
          <textarea id={`${id}l`} rows={2} maxLength={300} dir="auto" lang={line ? langOf(line, lineLang) : lang} autoFocus value={line} aria-describedby={`${id}n`} onChange={(e) => { setLine(e.target.value); setWarned(false); onPending?.(!!e.target.value.trim()); }} />
          <p id={`${id}n`}>{t.note}</p>
          <fieldset className="where"><legend>{t.where}</legend>
            {SECTIONS.map((s) => <label key={s}><input type="radio" name={`${id}s`} checked={section === s} onChange={() => setSection(s)} />{HEADS[lang][s]}</label>)}
          </fieldset>
          <div role="status">{warned && <p className="problem">{t.warn}</p>}</div>
          <div className="other"><button className="main">{warned ? t.anyway : t.add}</button><button type="button" onClick={shut}>{t.cancel}</button></div>
        </form>
      )}
    </div>
  );
}
