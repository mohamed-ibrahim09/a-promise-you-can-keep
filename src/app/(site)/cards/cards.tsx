"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { allLines, SECTIONS, type CardLines } from "@/core/card";
import { dirOf, LOCALES, type Lang } from "@/core/langs";
import { fromEditable, supportsNeeded, toEditable, type Draft, type EditableLine } from "@/core/saved";
import { langOf, type Answers } from "@/core/work";
import { supportQuestion } from "@/core/wording";
import { backend, changeCard, deleteAccount, deleteCard, loadCards, markCardShown, saveDraft, type Backend, type SavedCard } from "@/data/backend";
import { cards as others } from "@/texts";
import type { Same } from "@/texts/shape";
import { askedToSave, dropDraft, forgetEverything, markSaved, putDraft, readDraft } from "../../draft";
import { useLang, useSettings, useTexts } from "../../lang";
import { useOverlay } from "../../overlay";
import { Questions } from "../../questions";
import { AddLine } from "../check/add-line";
import { usePageName } from "../shell";
import { ChildCards, HEADS, Picture, Sentences } from "../check/child-cards";
import { Asks } from "./asks";
import { SignIn } from "./sign-in";

const OURS = {
  en: {
    title: "My cards", wait: "Checking sign-in", loading: "Getting your cards", waiting: "These lines will be saved:", dontSave: "Don't save these", unsaved: "These lines are not saved yet:", saveThese: "Save these",
    down: "Saved cards cannot be reached right now. You can still check a promise.", again: "Try again",
    empty: "No cards yet. Check a promise, use a line, then press \"Save for later\".", check: "Check a promise",
    notes: { saved: "Saved.", changed: "Changed.", removed: "Deleted.", out: "You are signed out.", gone: "Your account and everything in it are deleted." },
    seen: "Shown before. If you change it, your child will see what is different.", notSeen: "Not shown yet.", newer: "New version. It starts with what changed.",
    still: "Is this true this time?", blocked: "A line here needs that to be true. Change the card before you show it.", first: "Answer the question first.",
    show: "Show the card", change: "Change the card", remove: "Delete", sure: "Delete this card for good?", sureYes: "Delete it", back: "Keep it",
    editHelp: "We do not check your changes, so read them again yourself.", editSeen: "Your child saw the old version, so this will be a new one. It will start with what changed.",
    keepAsking: "Keep asking me before I show it:", drop: "Take it out", pending: "Your new line is not added yet. Add it or cancel it first.", save: "Save changes", cancel: "Cancel", choice: "Keep at least one line under \"Your choice\".", needLine: "A card needs at least one line.",
    out: "Sign out", account: "Delete my account", accountSure: "This deletes your account, every card, every guest link and every medicine record, for good.", accountYes: "Delete everything", accountBack: "Keep my account",
    problems: { card_stale: "This card was changed on another screen. This is the newest version.", card_limit: "You have 40 cards, which is the most we keep. Delete one first.", card_full: "This card has been changed 25 times, which is the most we keep. Make a new one.", card_big: "These lines are too long for one card. Make them shorter, or use two cards.", other: "That did not go through. Check your connection and try again." },
  },
  ar: {
    title: "كروتي", wait: "بنشوف الدخول", loading: "بنجيب كروتك", waiting: "الجمل دي هتتحفظ:", dontSave: "بلاش حفظ", unsaved: "الجمل دي لسه ما اتحفظتش:", saveThese: "حفظ الجمل دي",
    down: "مش عارفين نوصل للكروت المحفوظة دلوقتي. لسه {تقدري تراجعي|تقدر تراجع} وعد.", again: "{جربي|جرب} تاني",
    empty: "لسه مفيش كروت. {راجعي|راجع} وعد، {استخدمي|استخدم} جملة، وبعدين {دوسي|دوس} «حفظ لبعدين».", check: "{راجعي|راجع} وعد",
    notes: { saved: "اتحفظت.", changed: "اتغير.", removed: "اتمسح.", out: "تم تسجيل الخروج.", gone: "حسابك وكل اللي فيه اتمسحوا." },
    seen: "اتعرض قبل كده. لو اتغير، [بنتك هتشوف|طفلك هيشوف] إيه اللي اختلف.", notSeen: "لسه ما اتعرضش.", newer: "نسخة جديدة. بتبدأ باللي اتغير.",
    still: "الكلام ده صح المرة دي؟", blocked: "فيه جملة هنا محتاجة إن الكلام ده يبقى صح. لازم الكارت يتغير قبل ما يتعرض.", first: "لازم إجابة قبل عرض الكارت.",
    show: "عرض الكارت", change: "تغيير الكارت", remove: "مسح", sure: "نمسح الكارت ده نهائي؟", sureYes: "أيوه، امسحوه", back: "خليه",
    editHelp: "إحنا مش بنراجع التغييرات دي، فمحتاجة قراية تاني منك.", editSeen: "[بنتك شافت|طفلك شاف] النسخة القديمة، فدي هتبقى نسخة جديدة وهتبدأ باللي اتغير.",
    keepAsking: "اسألوني تاني قبل العرض:", drop: "حذف الجملة", pending: "الجملة الجديدة لسه ما اتضافتش. لازم إضافة أو إلغاء الأول.", save: "حفظ التغييرات", cancel: "إلغاء", choice: "لازم تفضل جملة واحدة على الأقل تحت «اختيارك».", needLine: "الكارت محتاج جملة واحدة على الأقل.",
    out: "تسجيل الخروج", account: "مسح حسابي", accountSure: "ده هيمسح حسابك وكل الكروت وكل لينكات الضيوف وكل مواعيد الدوا نهائي.", accountYes: "امسحوا كل حاجة", accountBack: "خلوا حسابي",
    problems: { card_stale: "الكارت ده اتغير من شاشة تانية. دي أحدث نسخة.", card_limit: "عندك 40 كارت، وده أقصى عدد. {امسحي|امسح} واحد الأول.", card_full: "الكارت ده اتغير 25 مرة، وده أقصى عدد. {اعملي|اعمل} كارت جديد.", card_big: "الجمل دي أطول من كارت واحد. ممكن تتقصر، أو تبقى كارتين.", other: "حصلت مشكلة. {اتأكدي|اتأكد} من النت {وجربي|وجرب} تاني." },
  },
} as const;
export type CardsTexts = Same<(typeof OURS)["en"]>;
const T: Readonly<Record<Lang, CardsTexts>> = { ...OURS, ...others };
type Texts = CardsTexts;
type Problem = keyof Texts["problems"];
type Note = keyof Texts["notes"];
const problemOf = (e: unknown): Problem => (e instanceof Error && e.message in T.en.problems ? (e.message as Problem) : "other");

/** A card as the parent sees it: the same pictures, headings and lines the child gets. */
const Lines = ({ lines }: { lines: CardLines }) => {
  const lang = langOf(allLines(lines).join(" "), useLang()), heads = HEADS[lang];
  return <ul className="lines">{SECTIONS.flatMap((s) => lines[s].map((l) => (
    <li key={s + l} lang={langOf(l, lang)} dir={dirOf(langOf(l, lang))}><Picture of={s} /><div><p className="head">{heads[s]}</p><p><Sentences line={l} /></p></div></li>
  )))}</ul>;
};

export function Cards() {
  const { lang } = useSettings();
  const t = useTexts(T), change = usePageName("/change");
  const [api, setApi] = useState<Backend | null>(null);
  const [state, setState] = useState<"wait" | "out" | "loading" | "in" | "down">("wait");
  const [cards, setCards] = useState<SavedCard[]>([]);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [note, setNote] = useState<Note | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [answers, setAnswers] = useState<Record<string, Answers>>({}); // for this evening: kept until the page is left, never saved
  const [leaving, setLeaving] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const top = useCallback(() => heading.current?.focus(), []);
  const showing = useOverlay<SavedCard>(top);

  const keep = useCallback(async (b: Backend) => {
    const waiting = readDraft();
    if (!waiting) return;
    dropDraft(); // taken first, so a second run cannot save it twice
    try { await saveDraft(b, waiting); markSaved(waiting); setNote("saved"); setProblem(null); setDraft(null); }
    catch (e) { putDraft(waiting); setProblem(problemOf(e)); setDraft(waiting); }
  }, []);
  /** `asked`: the parent pressed Save in this tab, or signed in with the lines in front of them. */
  const open = useCallback(async (b: Backend, asked: boolean) => {
    setState("loading"); setProblem(null);
    if (asked) await keep(b);
    try { setCards(await loadCards(b)); setState("in"); top(); } catch { setState("down"); }
  }, [keep, top]);

  const start = useCallback(async (resetting = false) => {
    setState("wait");
    try {
      const b = await backend();
      setApi(b);
      if (resetting) return setState("out"); // the link wins over whoever is signed in here
      const { data, error } = await b.auth.getSession();
      if (error) return setState("down");
      if (data.session) await open(b, askedToSave()); else setState("out");
    } catch { setState("down"); }
  }, [open]);

  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const token = new URLSearchParams(location.search).get("token");
    if (token) { setResetToken(token); history.replaceState(null, "", "/cards"); } // keep it out of the address bar
    setDraft(readDraft());
    void start(!!token);
  }, [start]);

  /** Runs one change, then shows what the database now holds. */
  async function run(action: (b: Backend) => Promise<unknown>, done: Note | null): Promise<boolean> {
    if (!api) return false;
    setProblem(null); setNote(null);
    let failed: Problem | null = null;
    try { await action(api); } catch (e) { failed = problemOf(e); }
    try { setCards(await loadCards(api)); } catch { failed ??= "other"; }
    setProblem(failed);
    if (!failed && done) { setNote(done); top(); }
    return !failed;
  }
  async function leave(all: boolean) {
    if (!api) return;
    setProblem(null);
    try { await (all ? deleteAccount(api) : api.auth.signOut()); } catch { return setProblem("other"); }
    forgetEverything(); setDraft(null);
    setCards([]); setAnswers({}); setLeaving(false); setNote(all ? "gone" : "out"); setState("out"); top();
  }
  const drop = () => { dropDraft(); setDraft(null); top(); };

  const shown = showing.value;
  return <>
    {/* What changed is told once. After that the card is just the card. */}
    {shown && <ChildCards card={shown.card.shownAt ? { ...shown.card, opening: null } : shown.card} onClose={showing.close} />}
    <div className="check mine" hidden={!!shown}>
      <h1 ref={heading} tabIndex={-1}>{t.title}</h1>
      <div role="status">
        {note && <p className="note">{t.notes[note]}</p>}
        {problem && <p className="problem">{t.problems[problem]}</p>}
        {(state === "wait" || state === "loading") && <p>{t[state]}</p>}
      </div>
      {state === "down" && <><p>{t.down}</p><p className="other"><button type="button" className="main" onClick={() => void start()}>{t.again}</button><Link href="/check">{t.check}</Link></p></>}
      {state === "out" && api && <div className={draft ? "gate two" : "gate"}>
        <SignIn api={api} resetToken={resetToken} isNew={!!draft} onDone={() => { setNote(null); setResetToken(null); askedToSave(); void open(api, true); }} />
        {draft && <section className="slip waiting"><h2 className="small">{t.waiting}</h2><Lines lines={draft.lines} /><button type="button" className="quiet" onClick={drop}>{t.dontSave}</button></section>}
      </div>}
      {state === "in" && api && <>
        {draft && <section className="slip waiting"><h2 className="small">{t.unsaved}</h2><Lines lines={draft.lines} />
          <div className="other"><button type="button" className="main" onClick={async () => { await keep(api); try { setCards(await loadCards(api)); } catch { setProblem("other"); } top(); }}>{t.saveThese}</button><button type="button" className="quiet" onClick={drop}>{t.dontSave}</button></div></section>}
        {!cards.length && <><p>{t.empty}</p><p><Link className="main" href="/check">{t.check}</Link></p></>}
        <p><Link href="/change">{change}</Link></p>
        <ul className="saved">
          {cards.map((c) => (
            <Saved key={`${c.id}/${c.card.version}`} saved={c} t={t} answers={answers[c.id] ?? {}} setAnswers={(a) => setAnswers({ ...answers, [c.id]: a })}
              show={async () => { if (await run((b) => markCardShown(b, c), null)) showing.open(c); }}
              change={(rows) => run((b) => { const n = fromEditable(rows); return changeCard(b, c, n.lines, n.needs); }, "changed")}
              remove={() => run((b) => deleteCard(b, c.id), "removed")} />
          ))}
        </ul>
        <Asks api={api} cards={cards} save={(add, to) => run((b) => {
          if (!to) return saveDraft(b, { ...fromEditable([add]), shown: false });
          const n = fromEditable([...toEditable(to.card.lines, to.needs), add]);
          return changeCard(b, to, n.lines, n.needs);
        }, "saved")} />
        <div className="other account">
          <button type="button" onClick={() => void leave(false)}>{t.out}</button>
          {!leaving && <button type="button" className="quiet" onClick={() => setLeaving(true)}>{t.account}</button>}
        </div>
        {leaving && <div className="sure"><p>{t.accountSure}</p>
          <button type="button" className="danger" onClick={() => void leave(true)}>{t.accountYes}</button>
          <button type="button" autoFocus onClick={() => setLeaving(false)}>{t.accountBack}</button>
        </div>}
      </>}
    </div>
  </>;
}

function Saved({ saved, t, answers, setAnswers, show, change, remove }: {
  saved: SavedCard; t: Texts; answers: Answers; setAnswers: (a: Answers) => void; show: () => Promise<void>; change: (rows: EditableLine[]) => Promise<boolean>; remove: () => Promise<boolean>;
}) {
  const { lang, people } = useSettings();
  const { card, needs, id } = saved;
  const original = toEditable(card.lines, needs);
  const [rows, setRows] = useState<(EditableLine & { was: string | null })[] | null>(null);
  const [asking, setAsking] = useState(false);
  const [pending, setPending] = useState(false), [held, setHeld] = useState(false);
  const [busy, setBusy] = useState(false);
  const changeButton = useRef<HTMLButtonElement>(null), list = useRef<HTMLDivElement>(null);
  const once = async (f: () => Promise<unknown>) => { if (busy) return; setBusy(true); try { await f(); } finally { setBusy(false); } };

  const questions = supportsNeeded(card.lines, needs);
  const ready = questions.every((s) => answers[s] === true), blocked = questions.some((s) => answers[s] === false);
  const date = new Date(saved.savedAt).toLocaleDateString(LOCALES[lang], { weekday: "long", day: "numeric", month: "long" });

  if (rows) {
    const kept = rows.filter((r) => r.line.trim());
    const why = !kept.length ? t.needLine : original.some((r) => r.section === "choice") && !kept.some((r) => r.section === "choice") ? t.choice : null;
    const next = fromEditable(rows);
    const same = JSON.stringify([next.lines, next.needs]) === JSON.stringify([card.lines, fromEditable(original).needs]);
    const set = (i: number, part: Partial<EditableLine>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...part } : r)));
    return (
      <li className="slip editing" ref={(el) => { list.current = el as unknown as HTMLDivElement; }}>
        <p>{t.editHelp}{card.shownAt && ` ${t.editSeen}`}</p>
        {rows.map((r, i) => {
          const need = r.was === null ? null : needs[r.was] ?? null;
          return (
            <div className="row" key={i}>
              <label htmlFor={`${id}${i}`}>{HEADS[lang][r.section]}</label>
              <textarea className="grow" id={`${id}${i}`} autoFocus={i === 0} dir="auto" lang={langOf(r.line, lang)} rows={2} maxLength={600} value={r.line} onChange={(e) => set(i, { line: e.target.value, need: e.target.value.trim() === r.was ? need : r.need })} />
              {/* Our own line always needs its support. Only the parent can say whether their new wording does. */}
              {need && r.line.trim() !== r.was && <label className="tick"><input type="checkbox" checked={r.need !== null} onChange={(e) => set(i, { need: e.target.checked ? need : null })} /><span>{t.keepAsking} {supportQuestion(need, lang, people)}</span></label>}
              <button type="button" className="quiet" aria-describedby={`${id}${i}`} onClick={() => { setRows(rows.filter((_, j) => j !== i)); setTimeout(() => list.current?.querySelector("textarea")?.focus()); }}>{t.drop}</button>
            </div>
          );
        })}
        <AddLine lineLang={langOf(allLines(card.lines).join(" "), lang)} onPending={(p) => { setPending(p); setHeld(false); }} has={rows.map((r) => r.line)} onAdd={(section, line) => setRows([...rows, { section, line, need: null, was: null }])} />
        <div role="status">{why && <p className="problem">{why}</p>}{held && <p className="problem">{t.pending}</p>}</div>
        <div className="other">
          <button type="button" className="main" disabled={!!why || (same && !pending)} onClick={() => pending ? setHeld(true) : void once(async () => { if (await change(rows)) setRows(null); })}>{t.save}</button>
          <button type="button" onClick={() => { setRows(null); setTimeout(() => changeButton.current?.focus()); }}>{t.cancel}</button>
        </div>
      </li>
    );
  }
  return (
    <li className="slip">
      <h2 className="small" id={`date-${id}`}>{date}</h2>
      <Lines lines={card.lines} />
      <p>{card.shownAt ? t.seen : card.opening ? t.newer : t.notSeen}</p>
      {questions.length > 0 && <div className="questions">
        <p>{t.still}</p>
        <Questions ask={questions} answers={answers} answer={(s, y) => setAnswers({ ...answers, [s]: y })} />
      </div>}
      <div role="status">{blocked && <p className="problem">{t.blocked}</p>}</div>
      <div className="other">
        <button type="button" className="main" disabled={!ready} aria-describedby={`date-${id}`} onClick={() => void once(show)}>{t.show}</button>
        <button ref={changeButton} type="button" aria-describedby={`date-${id}`} onClick={() => { setAsking(false); setPending(false); setHeld(false); setRows(original.map((r) => ({ ...r, was: r.line }))); }}>{t.change}</button>
        {!asking && <button type="button" className="quiet" aria-describedby={`date-${id}`} onClick={() => setAsking(true)}>{t.remove}</button>}
      </div>
      {!ready && !blocked && <p>{t.first}</p>}
      {asking && <div className="sure"><p>{t.sure}</p>
        <button type="button" className="danger" onClick={() => void once(remove)}>{t.sureYes}</button>
        <button type="button" autoFocus onClick={() => { setAsking(false); setTimeout(() => changeButton.current?.focus()); }}>{t.back}</button>
      </div>}
    </li>
  );
}
