"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { EXAMPLES, storedExample } from "@/ai/examples";
import type { Labelled, Mode } from "@/ai/label";
import { createCard, markShown, type Card, type Section } from "@/core/card";
import { checkCoverage } from "@/core/coverage";
import { decide } from "@/core/rules";
import { fromEditable, type EditableLine } from "@/core/saved";
import { SUPPORTS, type Claim, type Decision, type Gender, type Support } from "@/core/types";
import { SUPPORT_QUESTIONS } from "@/core/wording";
import { useLang } from "../shell";
import { ChildCards } from "./child-cards";

const MAX = 300;
/** Carries the chosen lines to the sign-in page. It stays in this browser tab. */
export const DRAFT_KEY = "cards-to-save";
const T = {
  en: {
    title: "What do you want to promise?", label: "Type it the way you would say it", go: "Check it", busy: "Checking",
    try: "Or try one of these", parent: "I am the", mum: "mother", dad: "father", child: "My child is a", boy: "boy", girl: "girl",
    result: "What we found", yes: "Yes", no: "No, or not sure",
    mode: { example: "Stored example. The AI was not used.", ai: "Labelled by AI. The rules and the sentences are ours.", basic: "Basic check only. The AI is not available now, so this uses simple keyword rules and misses more." },
    who: { other: "Someone else decides this, so only they can promise it.", nobody: "Nobody can be sure of this.", parent: "You decide this, so you can promise it.", unclear: "" },
    maybe: "This is honest about what is not known. It still needs something your child can count on.",
    comfort: "This is yours to say.", unchecked: "Not checked. We could not tell what this says, so read it again yourself.",
    ask: "To offer you a line, we need to know what is true this time:", none: "Without one of these, there is no line we can offer. Nothing goes to your child.",
    offer: "You can say:", edit: "Change the words if you like", edited: "You changed this line, so it has not been checked.",
    use: "Use this line", used: "Added", cards: "Show the cards", cardsHelp: "The lines you chose, one at a time.", save: "Save for later", saveHelp: "Needs an account.",
    error: "The check did not go through. Look at your connection and press Check it again.",
  },
  ar: {
    title: "عايزة توعدي بإيه؟", label: "اكتبيها زي ما هتقوليها", go: "راجعي", busy: "بنراجع",
    try: "أو جربي واحدة من دول", parent: "أنا", mum: "الأم", dad: "الأب", child: "عندي", boy: "ولد", girl: "بنت",
    result: "لقينا إيه", yes: "أيوه", no: "لأ، أو مش متأكدة",
    mode: { example: "مثال محفوظ. الذكاء الاصطناعي ما اشتغلش هنا.", ai: "التصنيف بالذكاء الاصطناعي. القواعد والجمل مكتوبة مننا.", basic: "مراجعة بسيطة بس. الذكاء الاصطناعي مش متاح دلوقتي، فبنستخدم قواعد كلمات بسيطة وبيفوتها حاجات أكتر." },
    who: { other: "حد تاني هو اللي بيقرر ده، فهو بس اللي يقدر يوعد بيه.", nobody: "محدش يقدر يتأكد من ده.", parent: "ده قرارك، يعني تقدري توعدي بيه.", unclear: "" },
    maybe: "الجملة دي صريحة في اللي مش معروف. بس لسه محتاجة حاجة ثابتة الطفل يعتمد عليها.",
    comfort: "دي كلمتك إنتي.", unchecked: "ما اتراجعتش. مش قادرين نحدد الجملة دي بتقول إيه، فاقريها تاني بنفسك.",
    ask: "علشان نعرض جملة، محتاجين نعرف إيه الحقيقي المرة دي:", none: "من غير حاجة من دول مفيش جملة نقدر نعرضها. مفيش حاجة هتوصل للطفل.",
    offer: "ممكن تقولي:", edit: "غيّري الكلام لو حبيتي", edited: "غيرتي الجملة، يعني دلوقتي ما اتراجعتش.",
    use: "استخدمي الجملة دي", used: "اتضافت", cards: "اعرضي الكروت", cardsHelp: "الجمل اللي اخترتيها، واحدة واحدة.", save: "احفظي لبعدين", saveHelp: "محتاجة حساب.",
    error: "المراجعة ما تمتش. شوفي الاتصال ودوسي راجعي تاني.",
  },
} as const;

const sectionOf = (c: Claim): Section =>
  c.type === "COMFORT" ? "choice" : c.type === "END" ? "ends" : c.controller === "parent" ? "stays" : "changes";

export function Checker() {
  const lang = useLang();
  const t = T[lang];
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [found, setFound] = useState<{ text: string; mode: Mode; claims: Claim[] } | null>(null);
  const [parent, setParent] = useState<Gender>("f");
  const [child, setChild] = useState<Gender>("m");
  const [confirmed, setConfirmed] = useState<ReadonlySet<Support>>(new Set());
  const [chosen, setChosen] = useState<Record<string, EditableLine>>({});
  const [shown, setShown] = useState("");
  const router = useRouter();
  const [card, setCard] = useState<Card | null>(null);

  // On a phone the result starts below the screen, so move there when it arrives.
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (found) heading.current?.focus(); }, [found]);

  async function check(value: string) {
    setText(value); setFailed(false); setFound(null); setChosen({}); setConfirmed(new Set());
    const stored = storedExample(value);
    if (stored) return setFound({ text: value, mode: "example", claims: stored.claims });
    setBusy(true);
    try {
      const res = await fetch("/api/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: value }) });
      if (!res.ok) throw new Error();
      setFound({ text: value, ...((await res.json()) as Labelled) });
    } catch { setFailed(true); } finally { setBusy(false); }
  }
  const submit = (e: FormEvent) => { e.preventDefault(); if (text.trim()) void check(text); };

  function confirm(s: Support, yes: boolean) {
    const next = new Set(confirmed);
    if (yes) next.add(s); else next.delete(s);
    setConfirmed(next);
    setChosen({}); // a line may lean on the answer that just changed
  }
  function show() {
    const { lines } = fromEditable(Object.values(chosen));
    setShown(JSON.stringify(lines));
    setCard(markShown(createCard(lines), new Date().toISOString()));
  }
  function save() {
    const { lines, needs } = fromEditable(Object.values(chosen));
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ lines, needs, shown: shown === JSON.stringify(lines) }));
    router.push("/cards");
  }

  if (card) return <ChildCards card={card} onClose={() => setCard(null)} />;
  const segments = found ? checkCoverage(found.text, found.claims) : [];
  const pick = (name: string, legend: string, v: Gender, set: (g: Gender) => void, m: string, f: string) => (
    <fieldset className="pick"><legend>{legend}</legend>
      {(["f", "m"] as const).map((g) => (
        <label key={g}><input type="radio" name={name} checked={v === g} onChange={() => { set(g); setChosen({}); }} />{g === "m" ? m : f}</label>
      ))}
    </fieldset>
  );

  return (
    <div className="check">
      <h1>{t.title}</h1>
      <form onSubmit={submit}>
        <label htmlFor="promise">{t.label}</label>
        <textarea id="promise" dir="auto" rows={3} maxLength={MAX} value={text} onChange={(e) => setText(e.target.value)} />
        {lang === "ar" && <div className="picks">{pick("parent", t.parent, parent, setParent, t.dad, t.mum)}{pick("child", t.child, child, setChild, t.boy, t.girl)}</div>}
        <button className="main" disabled={busy || !text.trim()}>{busy ? t.busy : t.go}</button>
      </form>
      <h2 className="small">{t.try}</h2>
      <ul className="examples">
        {EXAMPLES.filter((e) => e.lang === lang).map((e) => (
          <li key={e.text}><button type="button" onClick={() => void check(e.text)}>{e.text}</button></li>
        ))}
      </ul>

      <div aria-live="polite">
        {failed && <p className="problem">{t.error}</p>}
        {found && <>
          <h2 ref={heading} tabIndex={-1}>{t.result}</h2>
          <p className={`mode ${found.mode}`}>{t.mode[found.mode]}</p>
          <ol className="found">
            {segments.map((s, i) => {
              if (s.kind === "unchecked") return <li key={i} className="unchecked"><p className="said" dir="auto">{s.text}</p><p>{t.unchecked}</p></li>;
              const d = decide(s.claim, confirmed, { lang, parent, child });
              return <Found key={i} claim={s.claim} decision={d} t={t} lang={lang} confirmed={confirmed} confirm={confirm}
                chosen={chosen[i]?.line} choose={(line) => setChosen({ ...chosen, [i]: { section: sectionOf(s.claim), line, need: "support" in d ? d.support : null } })} />;
            })}
          </ol>
          {Object.keys(chosen).length > 0 && <p className="finish"><button type="button" className="main" onClick={show}>{t.cards}</button> {t.cardsHelp}</p>}
          {Object.keys(chosen).length > 0 && <p className="finish"><button type="button" onClick={save}>{t.save}</button> {t.saveHelp}</p>}
        </>}
      </div>
    </div>
  );
}

function Found({ claim, decision, t, lang, confirmed, confirm, chosen, choose }: {
  claim: Claim; decision: Decision; t: (typeof T)["en" | "ar"]; lang: "en" | "ar"; confirmed: ReadonlySet<Support>;
  confirm: (s: Support, yes: boolean) => void; chosen: string | undefined; choose: (line: string) => void;
}) {
  const offered = "sentence" in decision ? decision.sentence : "";
  const [draft, setDraft] = useState<{ from: string; line: string }>({ from: "", line: "" });
  const line = draft.from === offered ? draft.line : offered;
  const questions = SUPPORTS.filter((s) => decision.kind === "needs-support" ? decision.options.includes(s) : "support" in decision && confirmed.has(s) && decision.support === s);
  const why = decision.kind === "not-checked" ? t.unchecked : decision.kind === "comfort" ? t.comfort
    : decision.kind === "keep" ? t.who.parent
    : claim.certainty !== "flat" && decision.kind !== "swap" ? t.maybe
    : t.who[claim.controller === "nobody" ? "nobody" : "other"];

  return (
    <li className={decision.kind}>
      <p className="said" dir="auto">{claim.text}</p>
      <p>{why}</p>
      {questions.length > 0 && <div className="questions">
        <p>{t.ask}</p>
        {questions.map((s) => (
          <fieldset key={s}><legend>{SUPPORT_QUESTIONS[s][lang]}</legend>
            <button type="button" aria-pressed={confirmed.has(s)} onClick={() => confirm(s, true)}>{t.yes}</button>
            <button type="button" aria-pressed={!confirmed.has(s)} onClick={() => confirm(s, false)}>{t.no}</button>
          </fieldset>
        ))}
        {decision.kind === "needs-support" && <p>{t.none}</p>}
      </div>}
      {offered && <label className="offer"><span>{t.offer}</span>
        <textarea dir="auto" rows={3} value={line} aria-description={t.edit} onChange={(e) => setDraft({ from: offered, line: e.target.value })} />
        {line !== offered && <span className="problem">{t.edited}</span>}
      </label>}
      {offered && <button type="button" className="main" disabled={!line.trim()} onClick={() => choose(line)}>{chosen === line ? t.used : t.use}</button>}
    </li>
  );
}
