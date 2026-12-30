"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { EXAMPLES, storedExample } from "@/ai/examples";
import { basicClaims } from "@/ai/keywords";
import type { Labelled, Mode } from "@/ai/label";
import { parseClaims } from "@/ai/parse";
import { allLines, createCard, markShown, openingOf, SECTIONS, type Card } from "@/core/card";
import { NEVER_PARENT } from "@/core/rules";
import { fromEditable } from "@/core/saved";
import { GENDERED, isAdded, isLang } from "@/core/langs";
import type { Claim, Decision, Lang, Support } from "@/core/types";
import { itemsOf, langOf, linesOf, newWork, TOPICS, type Item, type Topic, type Who, type Work } from "@/core/work";
import { supportsFor } from "@/core/wording";
import { soundsUnsure } from "@/core/words";
import { checker } from "@/texts";
import type { Same } from "@/texts/shape";
import { CHECK_WORK as KEEP, lastSaved, putDraft } from "../../draft";
import { PeoplePicker, useSettings, useTexts } from "../../lang";
import { useOverlay } from "../../overlay";
import { Questions } from "../../questions";
import { AddLine } from "./add-line";
import { ChildCards, HEADS, Picture, Sentences } from "./child-cards";

const MAX = 300, WAIT_MS = 15_000;
const OURS = {
  en: {
    title: "What do you want to promise?", label: "Type it the way you would say it", go: "Check it", busy: "Checking", empty: "Type a promise first.",
    left: (n: number) => (n >= 0 ? `${n} characters left` : `Too long by ${-n} characters. Try one or two promises.`),
    sent: "When the AI is on, your words go to Amazon Bedrock to be sorted. We do not store them.",
    try: "Or try one of these", again: "Check something else", result: "What we found",
    mode: { example: "A stored example, so the AI was not used.", ai: "The AI only sorted your words. It did not write any line here.", basic: "Basic check only. The AI is not available now, so we only look for certain words and will miss more." },
    who: { other: "Someone else decides this, so only they can promise it.", nobody: "Nobody can be sure of this.", parent: "You decide this, so you can promise it." },
    maybe: "This is honest about what is not known. It still needs something your child can count on.",
    comfort: "You can say this as it is.", unchecked: "Not checked. We could not tell what this says.",
    decides: "Who decides this?", me: "I do", someone: "Someone else", nobodyKnows: "Nobody can know", notYours: "Then it is better not to promise it.",
    ask: "To offer you a line, we need to know what is true this time. One yes is enough.", askOne: "To offer you a line, we need to know what is true this time.",
    none: "If none of these is true, we have no line for this promise. It is fine to leave it out.", dropped: "We took your line out, because it needed that to be true.",
    offer: "You can say:", ownOffer: "Your own words. Not checked.", edit: "Change the words", editLabel: "Your wording", edited: "You changed this line, so it has not been checked.", undo: "Use our wording again",
    use: "Use this line", used: "On the card", out: "Take it out",
    tray: "Your child's card", trayEmpty: "Nothing here yet. Use a line above, or add something that is sure.", cards: "Show the card", save: "Save for later", fresh: "Start an empty card", saveHelp: "Keeps it in My cards. Needs an account.", kept: "This card is already saved in My cards.",
  },
  ar: {
    title: "{عايزة توعدي|عايز توعد} بإيه؟", label: "{اكتبيها|اكتبها} زي ما {هتقوليها|هتقولها}", go: "{راجعي|راجع}", busy: "بنراجع", empty: "{اكتبي|اكتب} وعد الأول.",
    left: (n: number) => (n >= 0 ? `باقي ${n} حرف` : `أطول من اللازم بـ ${-n} حرف. {جربي|جرب} وعد أو اتنين.`),
    sent: "لما الذكاء الاصطناعي يكون شغال، كلامك بيروح Amazon Bedrock علشان يتصنف. إحنا مش بنحفظه.",
    try: "أو {جربي|جرب} واحدة من دول", again: "{راجعي|راجع} حاجة تانية", result: "لقينا إيه",
    mode: { example: "مثال محفوظ، فالذكاء الاصطناعي ما اشتغلش هنا.", ai: "الذكاء الاصطناعي صنّف كلامك بس. مفيش جملة هنا من كتابته.", basic: "مراجعة بسيطة بس. الذكاء الاصطناعي مش متاح دلوقتي، فبندور على كلمات معينة وهتفوتنا حاجات أكتر." },
    who: { other: "حد تاني هو اللي بيقرر ده، فهو بس اللي يقدر يوعد بيه.", nobody: "محدش يقدر يتأكد من ده.", parent: "ده قرارك، فالوعد ده في إيدك." },
    maybe: "الجملة دي صريحة، وبتقول إن فيه حاجة مش معروفة. بس لازم معاها حاجة ثابتة [بنتك تعتمد|الطفل يعتمد] عليها.",
    comfort: "دي جملة تتقال زي ما هي.", unchecked: "ما راجعناهاش. مش قادرين نحدد الجملة دي معناها إيه.",
    decides: "مين اللي بيقرر ده؟", me: "أنا", someone: "حد تاني", nobodyKnows: "محدش يعرف", notYours: "يبقى الأحسن ما يبقاش وعد.",
    ask: "علشان نقترح جملة، محتاجين نعرف إيه اللي هيحصل فعلًا المرة دي. إجابة واحدة بأيوه تكفي.", askOne: "علشان نقترح جملة، محتاجين نعرف إيه اللي هيحصل فعلًا المرة دي.",
    none: "لو مفيش حاجة من دول أكيدة، معندناش جملة للوعد ده. عادي إنه ما يتقالش.", dropped: "شلنا الجملة، لأنها كانت محتاجة ده يبقى صح.",
    offer: "الجملة المقترحة:", ownOffer: "ده كلامك. ما راجعناهوش.", edit: "تغيير الكلام", editLabel: "الجملة بكلامك", edited: "الجملة اتغيرت، والنسخة الجديدة ما راجعناهاش.", undo: "رجوع لجملتنا",
    use: "استخدام الجملة دي", used: "على الكارت", out: "حذف الجملة",
    tray: "كارت [بنتك|طفلك]", trayEmpty: "لسه مفيش حاجة هنا. ممكن استخدام جملة من فوق، أو إضافة حاجة أكيدة.", cards: "عرض الكارت", save: "حفظ لبعدين", fresh: "كارت جديد فاضي", saveHelp: "هتلاقيه في كروتي. لازم حساب.", kept: "الكارت ده محفوظ خلاص في كروتي.",
  },
} as const;
/** The second tap. In the two languages a visitor can choose. */
const TAPS: Record<"en" | "ar", { ask: string; topics: Record<Topic, string> }> = {
  en: { ask: "What is it about?", topics: { END: "When it ends", NOISE: "Noise", PAIN: "Pain", TOUCH: "Hugs or touch", WAIT: "Waiting", RETURN: "Someone coming back", CROWD: "Lots of people", LIKING: "What people will like or feel", OTHER: "Something else" } },
  ar: { ask: "الجملة دي عن إيه؟", topics: { END: "هيخلص إمتى", NOISE: "الصوت والدوشة", PAIN: "الوجع", TOUCH: "الأحضان أو اللمس", WAIT: "الانتظار", RETURN: "حد هيرجع إمتى", CROWD: "الزحمة", LIKING: "الناس هتحب أو تحس بإيه", OTHER: "حاجة تانية" } },
};
export type CheckerTexts = Same<(typeof OURS)["en"]>;
const T: Readonly<Record<Lang, CheckerTexts>> = { ...OURS, ...checker };
type Texts = CheckerTexts;
interface Kept { mode: Mode; work: Work; /** What the child saw last. */ shown: Card | null }

/** Read back from this tab's own storage, so it is checked like any outside input. */
function restore(): Kept | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEEP) ?? "null") as Kept | null;
    const claims = v && parseClaims(JSON.stringify({ claims: v.work.claims }), v.work.text);
    if (!v || !claims || !["example", "ai", "basic"].includes(v.mode)) return null;
    const kept = { ...v, work: { ...v.work, lang: isLang(v.work.lang) ? v.work.lang : langOf(v.work.text), claims } };
    const who = { parent: "f", child: "m" } as const;
    linesOf(kept.work, itemsOf(kept.work, who), who);
    if (kept.shown) allLines(kept.shown.lines); // throws if anything else is wrong
    return kept;
  } catch { return null; }
}

export function Checker() {
  const { lang, people } = useSettings();
  const t = useTexts(T);
  const router = useRouter();
  const [text, setText] = useState("");
  const [state, setState] = useState<"" | "busy" | "empty">("");
  const [found, setFound] = useState<Kept | null>(null);
  const [jump, setJump] = useState(0);
  const [saved, setSaved] = useState("");
  const latest = useRef(0); // a slow answer must not replace a newer one
  const heading = useRef<HTMLHeadingElement>(null), box = useRef<HTMLTextAreaElement>(null), showButton = useRef<HTMLButtonElement>(null);
  const cards = useOverlay<Card>(useCallback(() => showButton.current?.focus(), []));

  useEffect(() => { setSaved(lastSaved()); const k = restore(); if (k) { setFound(k); setText(k.work.text); } }, []);
  useEffect(() => { try { if (found) sessionStorage.setItem(KEEP, JSON.stringify(found)); } catch { /* not kept, still works */ } }, [found]);
  // On a phone the answer would start below the screen, so go to it.
  useEffect(() => { if (jump) { heading.current?.focus({ preventScroll: true }); heading.current?.scrollIntoView({ block: "start" }); } }, [jump]);

  const show = (value: string, mode: Mode, claims: Claim[]) => { setFound((f) => ({ mode, work: { ...newWork(value, claims, langOf(value, lang)), kept: f ? linesOf(f.work, itemsOf(f.work, people), people) : [] }, shown: f?.shown ?? null })); setState(""); setJump((n) => n + 1); };
  async function check(value: string) {
    const mine = ++latest.current;
    setText(value);
    const stored = storedExample(value);
    if (stored) return show(value, "example", stored.claims);
    setState("busy");
    try {
      const res = await fetch("/api/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: value, lang: langOf(value, lang) }), signal: AbortSignal.timeout(WAIT_MS) });
      if (!res.ok) throw new Error();
      const { mode, claims } = (await res.json()) as Labelled;
      if (mine === latest.current) show(value, mode, claims);
    } catch {
      if (mine === latest.current) show(value, "basic", basicClaims(value, langOf(value, lang))); // the same simple rules run right here, so no connection is needed
    }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (state === "busy" || text.length > MAX) return;
    if (!text.trim()) { setState("empty"); return box.current?.focus(); }
    void check(text);
  }
  function restart() {
    latest.current++; // the lines on the card stay
    setState(""); setText("");
    setTimeout(() => { window.scrollTo(0, 0); box.current?.focus(); });
  }
  function startOver() {
    setFound(null); restart();
    try { sessionStorage.removeItem(KEEP); } catch { /* nothing kept */ }
  }
  const change = (part: Partial<Work>) => setFound((f) => f && { ...f, work: { ...f.work, ...part } });

  const work = found?.work;
  const items = work ? itemsOf(work, people) : [];
  const { lines, needs } = fromEditable(work ? linesOf(work, items, people) : []);
  const now = JSON.stringify(lines), count = SECTIONS.reduce((n, s) => n + lines[s].length, 0);
  const left = MAX - text.length;

  function save() {
    putDraft({ lines, needs, shown: !!found?.shown && JSON.stringify(found.shown.lines) === now });
    router.push("/cards");
  }
  function showCard() {
    if (!found) return;
    // Seen before and different now: the child is told what changed, like with any saved card.
    const old = found.shown, before = old ? allLines(old.lines) : [], after = allLines(lines);
    const moved = !!old && JSON.stringify(before) !== JSON.stringify(after);
    const card = markShown({ ...createCard(lines), version: (old?.version ?? 0) + 1, opening: moved ? openingOf(before, after) : null }, new Date().toISOString());
    setFound({ ...found, shown: card });
    cards.open(card);
  }
  function takeOut(line: string) {
    if (!work) return;
    const picks = { ...work.picks };
    items.forEach((it, i) => { if (it.line?.trim() === line) delete picks[i]; });
    const gone = (l: { line: string }) => linesOf({ ...work, picks: {}, kept: [], own: [l as Work["own"][number]] }, [], people)[0]?.line.trim() === line;
    change({ picks, own: work.own.filter((o) => !gone(o)), kept: work.kept.filter((k) => k.line.trim() !== line) });
  }

  // Each question is asked once, by the first promise that needs it.
  const asked = new Set<Support>();
  return <>
    {cards.value && <ChildCards card={cards.value} onClose={cards.close} />}
    <div className={found ? "check done" : "check"} hidden={!!cards.value}>
      <div className="typing">
        <h1>{t.title}</h1>
        <form onSubmit={submit} noValidate>
          <label htmlFor="promise">{t.label}</label>
          <textarea ref={box} id="promise" dir="auto" lang={langOf(text, lang)} rows={3} value={text} aria-describedby="limit sent" aria-invalid={left < 0} onChange={(e) => { setText(e.target.value); setState((s) => (s === "empty" ? "" : s)); }} />
          <p id="limit" className={left < 0 ? "problem" : left > 60 ? "unseen" : ""}>{t.left(left)}</p>
          {(GENDERED.has(lang) || GENDERED.has(langOf(text, lang))) && <PeoplePicker />}
          <button className="main" aria-disabled={state === "busy" || left < 0}>{state === "busy" ? t.busy : t.go}</button>
          <div role="status">{state === "empty" && <p className="problem">{t.empty}</p>}{state === "busy" && <p className="unseen">{t.busy}</p>}</div>
          <p id="sent" className="fine">{t.sent}</p>
        </form>
        {(!found || !text.trim()) && <><h2 className="small">{t.try}</h2>
          <ul className="examples">
            {EXAMPLES.filter((e) => e.lang === lang && (e.child ?? people.child) === people.child).map((e) => <li key={e.text}><button type="button" onClick={() => void check(e.text)}>{e.text}</button></li>)}
          </ul></>}
        {found && text.trim() && <button type="button" className="quiet" onClick={restart}>{t.again}</button>}
      </div>

      {found && work && <div className="answer">
        <h2 ref={heading} tabIndex={-1}>{t.result}</h2>
        <p className={`mode ${found.mode}`}>{t.mode[found.mode]}</p>
        <ol className="found">
          {items.map((it, i) => {
            const all = it.segment.kind === "claim" && (it.decision.kind === "needs-support" || "support" in it.decision) ? supportsFor(it.segment.claim.type) : [];
            const mine = all.filter((s) => !asked.has(s));
            // Once one is true, the others are not needed.
            const ask = "support" in it.decision ? mine.filter((s) => s === (it.decision as { support: Support }).support) : mine;
            ask.forEach((s) => asked.add(s));
            return <Found key={`${work.text}${i}`} n={i} item={it} t={t} ask={ask} work={work} change={change} only={all.length === 1} />;
          })}
        </ol>

        <section className="tray" aria-labelledby="tray">
          <h2 id="tray">{t.tray}</h2>
          {!count && <p>{t.trayEmpty}</p>}
          <ul>{SECTIONS.flatMap((s) => lines[s].map((l) => (
            <li key={s + l} className="slip"><Picture of={s} /><div><p className="head">{HEADS[lang][s]}</p><p lang={langOf(l, work.lang)} dir="auto" id={`tray-${s}${lines[s].indexOf(l)}`}><Sentences line={l} /></p></div>
              <button type="button" className="quiet" aria-describedby={`tray-${s}${lines[s].indexOf(l)}`} onClick={() => takeOut(l)}>{t.out}</button></li>
          )))}</ul>
          <AddLine lineLang={work.lang} has={SECTIONS.flatMap((s) => lines[s])} onAdd={(section, line, starter) => change({ own: [...work.own, { section, line, starter }] })} />
          {count > 0 && <div className="finish">
            <button ref={showButton} type="button" className="main" onClick={showCard}>{t.cards}</button>
            {saved === now ? <p role="status">{t.kept}</p> : <><button type="button" onClick={save}>{t.save}</button><p>{t.saveHelp}</p></>}
            <button type="button" className="quiet" onClick={startOver}>{t.fresh}</button>
          </div>}
        </section>
      </div>}
    </div>
  </>;
}

function Found({ n, item, t, ask, work, change, only }: { n: number; item: Item; t: Texts; ask: readonly Support[]; work: Work; change: (p: Partial<Work>) => void; only: boolean }) {
  const { segment, said, decision, offered, chosen, dropped, asked } = item;
  const page = useSettings().lang, taps = TAPS[page === "ar" ? "ar" : "en"], notMine = asked && !!work.who[n] && work.who[n] !== "me", topic = work.about?.[n];
  const [editing, setEditing] = useState(false);
  const own = decision.kind === "not-checked", edited = chosen && work.picks[n]!.words !== null;
  const line = item.line ?? offered ?? "";
  const lang = langOf(said, work.lang);
  const why = segment.kind === "unchecked" || own ? t.unchecked : decision.kind === "comfort" ? t.comfort : decision.kind === "keep" ? t.who.parent
    : (decision.kind === "attributed" || (segment.claim.certainty !== "flat" && (decision.kind === "needs-support" || (isAdded(work.lang) && soundsUnsure(said, work.lang))))) ? t.maybe
    : t.who[segment.claim.controller === "nobody" || NEVER_PARENT.has(segment.claim.type) ? "nobody" : "other"];
  const pick = (words: string | null) => change({ picks: { ...work.picks, [n]: { words, need: "support" in decision ? decision.support : null } } });
  const drop = () => { const picks = { ...work.picks }; delete picks[n]; change({ picks }); setEditing(false); };
  const noLine = decision.kind === "needs-support" && decision.options.every((s) => work.answers[s] === false);

  return (
    <li className={decision.kind}>
      <h3 className="said" dir="auto" lang={lang} id={`said-${n}`}>{mark(decision) ? <mark>{said}</mark> : said}</h3>
      <p>{why}</p>
      {asked && <fieldset className="question"><legend>{t.decides}</legend>
        {([["me", t.me], ["other", t.someone], ["nobody", t.nobodyKnows]] as [Who, string][]).map(([w, label]) => (
          <button key={w} type="button" aria-pressed={work.who[n] === w} onClick={() => { const picks = { ...work.picks }; delete picks[n]; change({ who: { ...work.who, [n]: w }, picks }); }}>{label}</button>
        ))}
      </fieldset>}
      {notMine && <fieldset className="question"><legend>{taps.ask}</legend>
        {TOPICS.map((k) => <button key={k} type="button" aria-pressed={topic === k} onClick={() => { const picks = { ...work.picks }; delete picks[n]; change({ about: { ...work.about, [n]: k }, picks }); }}>{taps.topics[k]}</button>)}
      </fieldset>}
      <div role="status">{notMine && topic === "OTHER" && <p>{t.notYours}</p>}</div>
      {ask.length > 0 && <div className="questions">
        {decision.kind === "needs-support" && <p>{only ? t.askOne : t.ask}</p>}
        <Questions ask={ask} answers={work.answers} answer={(s, y) => change({ answers: { ...work.answers, [s]: y } })} />
      </div>}
      <div role="status">{dropped && <p className="problem">{t.dropped}</p>}{noLine && <p>{t.none}</p>}</div>
      {offered !== null && <div className={chosen ? "slip yours offer" : "slip offer"}>
        <p>{own ? t.ownOffer : t.offer}</p>
        {editing
          ? <textarea className="grow" autoFocus dir="auto" lang={lang} rows={3} maxLength={600} aria-label={t.editLabel} aria-describedby={`said-${n} edited-${n}`} value={line} onChange={(e) => pick(e.target.value === offered ? null : e.target.value)} />
          : <p className="line" dir="auto" lang={langOf(line, work.lang)}><Sentences line={line} /></p>}
        <div id={`edited-${n}`}>{edited && !own && <p className="problem">{t.edited}</p>}</div>
        <div className="other">
          {chosen ? <><p className="on"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 13 5 5 9-11" /></svg>{t.used}</p><button type="button" className="quiet" aria-describedby={`said-${n}`} onClick={drop}>{t.out}</button></>
            : <button type="button" className="main" aria-describedby={`said-${n}`} onClick={() => pick(null)}>{t.use}</button>}
          {!editing && <button type="button" className="quiet" aria-describedby={`said-${n}`} onClick={() => { if (!chosen) pick(null); setEditing(true); }}>{t.edit}</button>}
          {editing && edited && <button type="button" className="quiet" onClick={() => { pick(null); setEditing(false); }}>{t.undo}</button>}
        </div>
      </div>}
    </li>
  );
}
/** The yellow mark means the same everywhere: these words are not yours to promise. */
const mark = (d: Decision) => d.kind === "swap" || d.kind === "needs-support" || d.kind === "attributed";
