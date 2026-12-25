"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { basicSituations, canQuoteAsPlan, CHANGE_EXAMPLES, storedChange, type Picked } from "@/ai/change";
import { allLines, createCard, markShown, openingOf, SECTIONS, type Card, type Section } from "@/core/card";
import { linesFor, newChange, parseChangeWork, SITUATION_NAMES, SITUATIONS, supportsAsked, type ChangeLine, type ChangeWork } from "@/core/changes";
import { GENDERED } from "@/core/langs";
import { fromEditable } from "@/core/saved";
import type { Lang, Support, Voice } from "@/core/types";
import { langOf, yes } from "@/core/work";
import { STARTERS, swapSentence } from "@/core/wording";
import { change as others } from "@/texts";
import type { Same } from "@/texts/shape";
import { CHANGE_WORK, lastSaved, putDraft, tab } from "../../draft";
import { PeoplePicker, useSettings, useTexts } from "../../lang";
import { useOverlay } from "../../overlay";
import { Questions } from "../../questions";
import { AddLine } from "../check/add-line";
import { ChildCards, HEADS, Picture, Sentences } from "../check/child-cards";

const MAX = 300, WAIT_MS = 15_000;
const OURS = {
  en: {
    title: "What is going to change?", label: "Describe the change in your own words", go: "Make the cards", busy: "Working", empty: "Describe the change first.",
    left: (n: number) => (n >= 0 ? `${n} characters left` : `Too long by ${-n} characters. Try one change at a time.`),
    sent: "When the AI is on, your words go to Amazon Bedrock to be sorted. We do not store them.",
    try: "Or try one of these", result: "Cards for this change", again: "Edit what I wrote", fresh: "Explain another change", toCards: "Back to the cards",
    mode: { example: "A stored example, so the AI was not used.", ai: "The AI only picked the kind of change. It did not write any line here.", basic: "Basic check only. The AI is not available now, so we only look for certain words and will miss more." },
    kinds: "Kind of change", fix: "Not right? Change it", unknown: "We could not tell what kind of change this is. Pick what fits, or write your own lines below.",
    ask: "Some cards promise something, so we need to know what is true this time.", waiting: (n: number) => `Cards still waiting for a yes: ${n}`,
    review: "Read every card before your child does.", own: "Your own words. Not checked.",
    notOwn: "We left your own words out, because they say something no plan can decide.", toCheck: "Check them as a promise",
    edit: "Change the words", editLabel: "Your wording", edited: "You changed this line, so it has not been checked.", undo: "Use our wording again", out: "Take it out", back: "Put it back",
    cards: "Show the card", save: "Save for later", saveHelp: "Keeps it in My cards. Needs an account.", kept: "This card is already saved in My cards.",
  },
  ar: {
    title: "إيه اللي هيتغير؟", label: "احكي التغيير بكلامك", go: "{اعملي|اعمل} الكروت", busy: "بنجهز", empty: "{اكتبي|اكتب} التغيير الأول.",
    left: (n: number) => (n >= 0 ? `باقي ${n} حرف` : `أطول من اللازم بـ ${-n} حرف. {جربي|جرب} تغيير واحد في المرة.`),
    sent: "لما الذكاء الاصطناعي يكون شغال، كلامك بيروح Amazon Bedrock علشان يتصنف. إحنا مش بنحفظه.",
    try: "أو {جربي|جرب} واحدة من دول", result: "كروت التغيير ده", again: "تعديل اللي كتبته", fresh: "احكي عن تغيير تاني", toCards: "رجوع للكروت",
    mode: { example: "مثال محفوظ، فالذكاء الاصطناعي ما اشتغلش هنا.", ai: "الذكاء الاصطناعي اختار نوع التغيير بس. مفيش جملة هنا من كتابته.", basic: "مراجعة بسيطة بس. الذكاء الاصطناعي مش متاح دلوقتي، فبندور على كلمات معينة وهتفوتنا حاجات أكتر." },
    kinds: "نوع التغيير", fix: "مش مظبوط؟ تغييره", unknown: "مش قادرين نحدد نوع التغيير. ممكن اختيار اللي ينطبق، أو كتابة جمل من عندك تحت.",
    ask: "فيه كروت بتوعد بحاجة، فمحتاجين نعرف إيه اللي هيحصل فعلًا المرة دي.", waiting: (n: number) => `كروت لسه مستنية إجابة بأيوه: ${n}`,
    review: "كل كارت محتاج قراية منك قبل [بنتك|طفلك].", own: "ده كلامك. ما راجعناهوش.",
    notOwn: "ما حطيناش كلامك في كارت، لأن فيه حاجة مفيش خطة تقدر تحددها.", toCheck: "مراجعته كوعد",
    edit: "تغيير الكلام", editLabel: "الجملة بكلامك", edited: "الجملة اتغيرت، والنسخة الجديدة ما راجعناهاش.", undo: "رجوع لجملتنا", out: "حذف الكارت", back: "رجوع الكارت",
    cards: "عرض الكارت", save: "حفظ لبعدين", saveHelp: "هتلاقيه في كروتي. لازم حساب.", kept: "الكارت ده محفوظ خلاص في كروتي.",
  },
} as const;
export type ChangeTexts = Same<(typeof OURS)["en"]>;
const T: Readonly<Record<Lang, ChangeTexts>> = { ...OURS, ...others };
type Texts = ChangeTexts;
interface Row { from: string; line: string; section: Section; need: Support | null; own: boolean }

export function Change() {
  const { lang, people } = useSettings();
  const t = useTexts(T);
  const router = useRouter();
  const [text, setText] = useState("");
  const [state, setState] = useState<"" | "busy" | "empty">("");
  const [found, setFound] = useState<ChangeWork | null>(null);
  const [writing, setWriting] = useState(true); // the last cards are kept while the parent writes again
  const [jump, setJump] = useState(0);
  const [fixing, setFixing] = useState(false);
  const [saved, setSaved] = useState("");
  const latest = useRef(0); // a slow answer must not replace a newer one
  const heading = useRef<HTMLHeadingElement>(null), box = useRef<HTMLTextAreaElement>(null), showButton = useRef<HTMLButtonElement>(null);
  const cards = useOverlay<Card>(useCallback(() => showButton.current?.focus(), []));

  useEffect(() => {
    setSaved(lastSaved());
    const kept = parseChangeWork(tab.get(CHANGE_WORK));
    if (kept) { setFound(kept); setWriting(false); setText(kept.text); setFixing(!kept.kinds.length); }
  }, []);
  useEffect(() => { if (found) tab.set(CHANGE_WORK, JSON.stringify(found)); }, [found]);
  useEffect(() => { if (jump) { heading.current?.focus({ preventScroll: true }); window.scrollTo(0, 0); } }, [jump]);
  const change = (part: Partial<ChangeWork>) => setFound((f) => f && { ...f, ...part });

  /** `other`: a different change. The child's last card was not about it, so nothing on it "changed". */
  function open(value: string, p: Picked, other = false) {
    setFixing(!p.situations.length); setState("");
    setFound((f) => ({ ...newChange(value, p.mode, p.situations, langOf(value, lang)), shown: other ? null : f?.shown ?? null }));
    toCards();
  }
  function toCards() { latest.current++; setState(""); setWriting(false); setJump((n) => n + 1); }
  async function make(value: string) {
    const mine = ++latest.current;
    setText(value);
    const stored = storedChange(value);
    if (stored) return open(value, { mode: "example", situations: stored.situations }, true);
    setState("busy");
    try {
      const res = await fetch("/api/change", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: value, lang: langOf(value, lang) }), signal: AbortSignal.timeout(WAIT_MS) });
      if (!res.ok) throw new Error();
      const picked = (await res.json()) as Picked;
      if (mine === latest.current) open(value, picked);
    } catch {
      if (mine === latest.current) open(value, { mode: "basic", situations: basicSituations(value, langOf(value, lang)) }); // the same simple rules run right here
    }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (state === "busy" || text.length > MAX) return;
    if (!text.trim()) { setState("empty"); return box.current?.focus(); }
    void make(text);
  }
  function again() { setWriting(true); setTimeout(() => { window.scrollTo(0, 0); box.current?.focus(); }); }
  function startOver() { setFound(null); tab.drop(CHANGE_WORK); setText(""); again(); }

  const { text: said, lang: saidIn, kinds, answers, edits, removed, own, shown } = found ?? newChange("", "basic", []);
  const voice: Voice = { lang: saidIn, ...people }, confirmed = yes(answers);
  const quotable = canQuoteAsPlan(said, saidIn);
  const picked = linesFor(SITUATIONS.filter((s) => kinds.includes(s)));
  const quote: ChangeLine = { section: "changes", need: "TELL_CHANGES", say: (v) => swapSentence("PLAN", "TELL_CHANGES", v, said) };
  const all = quotable && picked.length ? [quote, ...picked] : picked;
  const offered = SECTIONS.flatMap((s) => all.filter((l) => l.section === s && (!l.need || confirmed.has(l.need))));
  const row = (from: string, r: Omit<Row, "from" | "line">): Row => ({ from, line: edits[from] ?? from, ...r });
  const rows = [
    ...offered.map((l) => row(l.say(voice), { section: l.section, need: l.need, own: l === quote })),
    // Last, so a new one shows up right above the place it was written.
    ...own.map((o) => row(STARTERS[o.starter ?? -1]?.line(voice) ?? o.line, { section: o.section, need: null, own: o.starter === undefined })),
  ].filter((r, i, list) => list.findIndex((x) => x.from === r.from) === i);
  const { lines, needs } = fromEditable(rows.filter((r) => !removed.includes(r.from)));
  const now = JSON.stringify(lines), left = MAX - text.length;

  function showCard() {
    // Seen before and different now: the child is told what changed, like with any saved card.
    const before = shown ? allLines(shown.lines) : [], after = allLines(lines);
    const moved = !!shown && JSON.stringify(before) !== JSON.stringify(after);
    const card = markShown({ ...createCard(lines), version: (shown?.version ?? 0) + 1, opening: moved ? openingOf(before, after) : null }, new Date().toISOString());
    change({ shown: card });
    cards.open(card);
  }
  function save() {
    putDraft({ lines, needs, shown: !!shown && JSON.stringify(shown.lines) === now });
    router.push("/cards");
  }
  function edit(from: string, words: string | null) {
    const next = { ...edits };
    if (words === null) delete next[from]; else next[from] = words;
    change({ edits: next });
  }
  /** The same words again bring their card back. */
  const add = (section: Section, line: string, starter?: number) => change({ own: [...own.filter((o) => o.line !== line), { section, line, starter }], removed: removed.filter((r) => r !== line) });
  const setOut = (from: string, out: boolean) => change({ removed: [...removed.filter((r) => r !== from), ...(out ? [from] : [])] });

  return <>
    {cards.value && <ChildCards card={cards.value} onClose={cards.close} />}
    <div className="change" hidden={!!cards.value}>
      {(!found || writing) && <div className="typing">
        <h1>{t.title}</h1>
        <form onSubmit={submit} noValidate>
          <label htmlFor="change">{t.label}</label>
          <textarea ref={box} id="change" dir="auto" lang={langOf(text, lang)} rows={3} value={text} aria-describedby="limit sent" aria-invalid={left < 0} onChange={(e) => { setText(e.target.value); setState((s) => (s === "empty" ? "" : s)); }} />
          <p id="limit" className={left < 0 ? "problem" : left > 60 ? "unseen" : ""}>{t.left(left)}</p>
          {(GENDERED.has(lang) || GENDERED.has(langOf(text, lang))) && <PeoplePicker />}
          <button className="main" aria-disabled={state === "busy" || left < 0}>{state === "busy" ? t.busy : t.go}</button>
          {found && <button type="button" className="quiet" onClick={() => { setText(found.text); toCards(); }}>{t.toCards}</button>}
          <div role="status">{state === "empty" && <p className="problem">{t.empty}</p>}{state === "busy" && <p className="unseen">{t.busy}</p>}</div>
          <p id="sent" className="fine">{t.sent}</p>
        </form>
        <h2 className="small">{t.try}</h2>
        <ul className="examples">
          {CHANGE_EXAMPLES.filter((e) => e.lang === lang).map((e) => <li key={e.text}><button type="button" onClick={() => void make(e.text)}>{e.text}</button></li>)}
        </ul>
      </div>}

      {found && !writing && <>
        <div className="told">
          <h1 ref={heading} tabIndex={-1}>{t.result}</h1>
          <p className="said" dir="auto" lang={saidIn}>{said}</p>
          <p className="other"><button type="button" className="quiet" onClick={again}>{t.again}</button><button type="button" className="quiet" onClick={startOver}>{t.fresh}</button></p>
        </div>

        <section className="slip settle">
          <fieldset className="kinds"><legend>{t.kinds}</legend>
            {kinds.length === 0 && <p role="status">{t.unknown}</p>}
            <div>
              {SITUATIONS.filter((s) => fixing || kinds.includes(s)).map((s) => fixing
                ? <button key={s} type="button" aria-pressed={kinds.includes(s)} onClick={() => change({ kinds: kinds.includes(s) ? kinds.filter((k) => k !== s) : [...kinds, s] })}>{SITUATION_NAMES[s][lang]}</button>
                : <span key={s} className="kind">{SITUATION_NAMES[s][lang]}</span>)}
              {!fixing && <button type="button" className="quiet" onClick={() => setFixing(true)}>{t.fix}</button>}
            </div>
            <p className={`mode fine ${found.mode}`}>{t.mode[found.mode]}</p>
          </fieldset>
          {all.length > 0 && <div className="questions">
            <p>{t.ask}</p>
            <Questions ask={supportsAsked(all)} answers={answers} answer={(s, y) => change({ answers: { ...answers, [s]: y } })} />
          </div>}
        </section>

        {all.length + own.length > 0 && <>
          <p className="who">{t.review}</p>
          {!quotable && all.length > 0 && <p>{t.notOwn} <Link href="/check">{t.toCheck}</Link></p>}
          <ol className="deck">
            {rows.map((r) => <Slip key={r.from} row={r} lang={langOf(r.from, saidIn)} head={HEADS[lang][r.section]} t={t} gone={removed.includes(r.from)}
              edit={(words) => edit(r.from, words)} setOut={(out) => setOut(r.from, out)} />)}
          </ol>
          <div role="status">{all.length > offered.length && <p>{t.waiting(all.length - offered.length)}</p>}</div>
        </>}
        <AddLine lineLang={voice.lang} has={rows.filter((r) => !removed.includes(r.from)).map((r) => r.from)} onAdd={add} />
        {allLines(lines).length > 0 && <div className="finish">
          <button ref={showButton} type="button" className="main" onClick={showCard}>{t.cards}</button>
          {saved === now ? <p role="status">{t.kept}</p> : <><button type="button" onClick={save}>{t.save}</button><p>{t.saveHelp}</p></>}
        </div>}
      </>}
    </div>
  </>;
}

function Slip({ row, lang, head, t, gone, edit, setOut }: { row: Row; lang: Lang; head: string; t: Texts; gone: boolean; edit: (words: string | null) => void; setOut: (out: boolean) => void }) {
  const [editing, setEditing] = useState(false);
  const { from, line } = row, changed = line !== from;
  return (
    <li className={gone ? "slip gone" : "slip"}>
      <h2><Picture of={row.section} />{head}</h2>
      {editing && !gone
        ? <textarea className="grow" autoFocus dir="auto" lang={lang} rows={3} maxLength={600} aria-label={t.editLabel} value={line} onChange={(e) => edit(e.target.value === from ? null : e.target.value)} />
        : <p className="line" dir="auto" lang={lang}><Sentences line={line} /></p>}
      {row.own ? <p className="fine">{t.own}</p> : changed && <p className="problem fine">{t.edited}</p>}
      <div className="other">
        {!gone && !editing && <button type="button" className="quiet" onClick={() => setEditing(true)}>{t.edit}</button>}
        {!gone && editing && changed && <button type="button" className="quiet" onClick={() => { edit(null); setEditing(false); }}>{t.undo}</button>}
        <button type="button" className="quiet" onClick={() => { setOut(!gone); setEditing(false); }}>{gone ? t.back : t.out}</button>
      </div>
    </li>
  );
}
