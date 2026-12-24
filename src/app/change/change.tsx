"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { canQuoteAsPlan, CHANGE_EXAMPLES, storedChange, type Picked } from "@/ai/change";
import type { Mode } from "@/ai/label";
import { createCard, markShown, SECTIONS, type Card } from "@/core/card";
import { linesFor, SITUATION_NAMES, SITUATIONS, supportsAsked, type ChangeLine, type Situation } from "@/core/changes";
import { fromEditable } from "@/core/saved";
import type { Gender, Support, Voice } from "@/core/types";
import { SUPPORT_QUESTIONS, swapSentence } from "@/core/wording";
import { DRAFT_KEY } from "../check/checker";
import { ChildCards, HEADS, PICTURES } from "../check/child-cards";
import { useLang } from "../shell";

const MAX = 300;
const T = {
  en: {
    title: "What is going to change?", label: "Describe the change in your own words", go: "Make the cards", busy: "Working",
    try: "Or try one of these", parent: "I am the", mum: "mother", dad: "father", child: "My child is a", boy: "boy", girl: "girl",
    result: "Cards for this change",
    mode: { example: "Stored example. The AI was not used.", ai: "The AI picked the kind of change. The sentences are ours, except the one in your own words.", basic: "Basic check only. The AI is not available now, so this uses simple keyword rules and misses more." },
    kinds: "Kind of change", empty: "We could not tell what kind of change this is. Pick what fits.",
    ask: "Some cards promise something. We only show them if it is true this time:", yes: "Yes", no: "No, or not sure",
    again: "Change what I wrote", fix: "Not right? Change it", waiting: (n: number) => `${n} more ${n === 1 ? "card is" : "cards are"} waiting for a yes above.`,
    review: "Read every card before your child does. Press the words to change them.",
    own: "Your own words. We have not checked them.", notOwn: "We left your own words out, because they say something no plan can decide.", toCheck: "Check them as a promise",
    edited: "You changed this line, so it has not been checked.", out: "Take out", back: "Put back",
    cards: "Show the cards", save: "Save for later", saveHelp: "Needs an account.",
    error: "That did not go through. Look at your connection and press Make the cards again.",
  },
  ar: {
    title: "إيه اللي هيتغير؟", label: "احكي التغيير بكلامك", go: "اعملي الكروت", busy: "بنجهز",
    try: "أو جربي واحدة من دول", parent: "أنا", mum: "الأم", dad: "الأب", child: "عندي", boy: "ولد", girl: "بنت",
    result: "كروت التغيير ده",
    mode: { example: "مثال محفوظ. الذكاء الاصطناعي ما اشتغلش هنا.", ai: "الذكاء الاصطناعي اختار نوع التغيير. الجمل مكتوبة مننا، ما عدا الجملة اللي بكلامك.", basic: "مراجعة بسيطة بس. الذكاء الاصطناعي مش متاح دلوقتي، فبنستخدم قواعد كلمات بسيطة وبيفوتها حاجات أكتر." },
    kinds: "نوع التغيير", empty: "مش قادرين نحدد نوع التغيير. اختاري اللي ينطبق.",
    ask: "فيه كروت بتوعد بحاجة. مش هنعرضها غير لو ده حقيقي المرة دي:", yes: "أيوه", no: "لأ، أو مش متأكدة",
    again: "غيّري اللي كتبتيه", fix: "مش مظبوط؟ غيّريه", waiting: (n: number) => `كروت لسه مستنية "أيوه" فوق: ${n}`,
    review: "اقري كل كارت قبل طفلك. دوسي على الكلام لو عايزة تغيريه.",
    own: "ده كلامك إنتي. إحنا ما راجعناهوش.", notOwn: "ما حطيناش كلامك في كارت، لأن فيه حاجة مفيش خطة تقدر تحددها.", toCheck: "راجعيه كوعد",
    edited: "غيرتي الجملة، يعني دلوقتي ما اتراجعتش.", out: "شيلي الكارت", back: "رجّعي الكارت",
    cards: "اعرضي الكروت", save: "احفظي لبعدين", saveHelp: "محتاجة حساب.",
    error: "الطلب ما وصلش. شوفي الاتصال ودوسي اعملي الكروت تاني.",
  },
} as const;

export function Change() {
  const lang = useLang();
  const t = T[lang];
  const router = useRouter();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [found, setFound] = useState<{ text: string; mode: Mode } | null>(null);
  const [fixing, setFixing] = useState(false);
  const [kinds, setKinds] = useState<readonly Situation[]>([]);
  const [parent, setParent] = useState<Gender>("f");
  const [child, setChild] = useState<Gender>("m");
  const [confirmed, setConfirmed] = useState<ReadonlySet<Support>>(new Set());
  // Both are keyed by the offered sentence, so a different sentence starts fresh.
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [removed, setRemoved] = useState<ReadonlySet<string>>(new Set());
  const [shown, setShown] = useState("");
  const [card, setCard] = useState<Card | null>(null);

  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (found) heading.current?.focus(); }, [found]);

  function open(value: string, p: Picked) {
    setKinds(p.situations);
    setFixing(p.situations.length === 0);
    setFound({ text: value, mode: p.mode });
  }
  async function make(value: string) {
    setText(value); setFailed(false); setFound(null); setConfirmed(new Set()); setEdits({}); setRemoved(new Set());
    const stored = storedChange(value);
    if (stored) return open(value, { mode: "example", situations: stored.situations });
    setBusy(true);
    try {
      const res = await fetch("/api/change", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: value }) });
      if (!res.ok) throw new Error();
      open(value, (await res.json()) as Picked);
    } catch { setFailed(true); } finally { setBusy(false); }
  }
  const submit = (e: FormEvent) => { e.preventDefault(); if (text.trim()) void make(text); };
  const toggle = <V,>(set: ReadonlySet<V>, v: V, on: boolean) => { const next = new Set(set); if (on) next.add(v); else next.delete(v); return next; };

  if (card) return <ChildCards card={card} onClose={() => setCard(null)} />;

  const voice: Voice = { lang, parent, child };
  const quotable = found !== null && canQuoteAsPlan(found.text);
  const own: ChangeLine | null = quotable
    ? { section: "changes", need: "TELL_CHANGES", say: (v) => swapSentence("PLAN", "TELL_CHANGES", v, found.text) } : null;
  const picked = linesFor(kinds);
  const all = own && picked.length ? [own, ...picked] : picked;
  const offered = SECTIONS.flatMap((s) => all.filter((l) => l.section === s && (!l.need || confirmed.has(l.need))));
  const rows = offered.map((l) => { const from = l.say(voice); return { from, section: l.section, need: l.need, own: l === own, line: edits[from] ?? from }; });
  const kept = rows.filter((r) => !removed.has(r.from) && r.line.trim());

  function show() {
    const { lines } = fromEditable(kept);
    setShown(JSON.stringify(lines));
    setCard(markShown(createCard(lines), new Date().toISOString()));
  }
  function save() {
    const { lines, needs } = fromEditable(kept);
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ lines, needs, shown: shown === JSON.stringify(lines) }));
    router.push("/cards");
  }
  const gender = (name: string, legend: string, v: Gender, set: (g: Gender) => void, m: string, f: string) => (
    <fieldset className="pick"><legend>{legend}</legend>
      {(["f", "m"] as const).map((g) => (
        <label key={g}><input type="radio" name={name} checked={v === g} onChange={() => set(g)} />{g === "m" ? m : f}</label>
      ))}
    </fieldset>
  );

  return (
    <div className="change">
      {!found && <>
        <h1>{t.title}</h1>
        <form onSubmit={submit}>
          <label htmlFor="change">{t.label}</label>
          <textarea id="change" dir="auto" rows={3} maxLength={MAX} value={text} onChange={(e) => setText(e.target.value)} />
          {lang === "ar" && <div className="picks">{gender("parent", t.parent, parent, setParent, t.dad, t.mum)}{gender("child", t.child, child, setChild, t.boy, t.girl)}</div>}
          <button className="main" disabled={busy || !text.trim()}>{busy ? t.busy : t.go}</button>
        </form>
        <h2 className="small">{t.try}</h2>
        <ul className="examples">
          {CHANGE_EXAMPLES.filter((e) => e.lang === lang).map((e) => (
            <li key={e.text}><button type="button" onClick={() => void make(e.text)}>{e.text}</button></li>
          ))}
        </ul>
      </>}

      <div aria-live="polite">{failed && <p className="problem">{t.error}</p>}</div>
      {found && <>
        <header className="told">
          <h1 ref={heading} tabIndex={-1}>{t.result}</h1>
          <blockquote dir="auto">{found.text}</blockquote>
          <button type="button" className="quiet" onClick={() => setFound(null)}>{t.again}</button>
        </header>

        <section className="settle">
          <fieldset className="kinds"><legend>{t.kinds}</legend>
            {kinds.length === 0 && <p>{t.empty}</p>}
            <div>
              {SITUATIONS.filter((s) => fixing || kinds.includes(s)).map((s) => fixing
                ? <button key={s} type="button" aria-pressed={kinds.includes(s)}
                    onClick={() => setKinds(kinds.includes(s) ? kinds.filter((k) => k !== s) : [...kinds, s])}>{SITUATION_NAMES[s][lang]}</button>
                : <span key={s} className="kind">{SITUATION_NAMES[s][lang]}</span>)}
              {!fixing && <button type="button" className="quiet" onClick={() => setFixing(true)}>{t.fix}</button>}
            </div>
            <p className={`mode ${found.mode}`}>{t.mode[found.mode]}</p>
          </fieldset>
          {all.length > 0 && <div className="asks">
            <p>{t.ask}</p>
            {supportsAsked(all).map((s) => (
              <fieldset key={s} aria-label={SUPPORT_QUESTIONS[s][lang]}>
                <span>{SUPPORT_QUESTIONS[s][lang]}</span>
                <button type="button" aria-pressed={confirmed.has(s)} onClick={() => setConfirmed(toggle(confirmed, s, true))}>{t.yes}</button>
                <button type="button" aria-pressed={!confirmed.has(s)} onClick={() => setConfirmed(toggle(confirmed, s, false))}>{t.no}</button>
              </fieldset>
            ))}
          </div>}
        </section>

        {all.length > 0 && <>
          <p className="who">{t.review}</p>
          {!quotable && <p>{t.notOwn} <Link href="/check">{t.toCheck}</Link></p>}
          <ol className="deck">
            {rows.map((r) => {
              const gone = removed.has(r.from);
              return (
                <li key={r.from} className={`${r.section}${gone ? " gone" : ""}`}>
                  <h2><svg viewBox="0 0 100 100" aria-hidden="true"><path d={PICTURES[r.section]} /></svg>{HEADS[lang][r.section]}</h2>
                  <textarea dir="auto" rows={3} disabled={gone} value={r.line} aria-label={HEADS[lang][r.section]}
                    onChange={(e) => setEdits({ ...edits, [r.from]: e.target.value })} />
                  {r.own ? <p>{t.own}</p> : r.line !== r.from && <p className="problem">{t.edited}</p>}
                  <button type="button" className="quiet" onClick={() => setRemoved(toggle(removed, r.from, !gone))}>{gone ? t.back : t.out}</button>
                </li>
              );
            })}
          </ol>
          {all.length > rows.length && <p>{t.waiting(all.length - rows.length)}</p>}
          {kept.length > 0 && <div className="ready">
            <button type="button" className="main" onClick={show}>{t.cards} ({kept.length})</button>
            <button type="button" onClick={save}>{t.save}</button>
            <span>{t.saveHelp}</span>
          </div>}
        </>}
      </>}
    </div>
  );
}
