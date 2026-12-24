"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { allLines, type Section } from "@/core/card";
import { fromEditable, parseDraft, supportsNeeded, toEditable, type EditableLine } from "@/core/saved";
import type { Support } from "@/core/types";
import { SUPPORT_QUESTIONS } from "@/core/wording";
import { backend, changeCard, deleteAccount, deleteCard, loadCards, markCardShown, saveDraft, type Backend, type SavedCard } from "@/data/backend";
import { ChildCards, HEADS } from "../check/child-cards";
import { DRAFT_KEY } from "../check/checker";
import { useLang } from "../shell";
import { SignIn } from "./sign-in";

const T = {
  en: {
    title: "My cards", wait: "Checking sign-in", loading: "Getting your cards", waiting: "Sign in and the cards you just made will be saved.",
    down: "Saved cards cannot be reached right now. You can still check a promise.", again: "Try again",
    empty: "No cards yet. Check a promise, choose a line, then press Save for later.", check: "Check a promise", saved: "Saved.",
    seen: "Already shown, so this version stays as it is.", notSeen: "Not shown yet.", newer: "New version. It starts with what changed.",
    still: "Is this true this time?", yes: "Yes", no: "No, or not sure", blocked: "A line on this card needs that to be true. Change the card before you show it.",
    show: "Show the cards", change: "Change the card", remove: "Delete", sure: "Delete this card for good?", sureYes: "Delete it", back: "Keep it",
    editHelp: "Your changes are not checked. Read them again yourself.", editSeen: "The old version was shown, so this will be a new one. It will start with what changed.",
    drop: "Remove this line", save: "Save changes", cancel: "Cancel", choice: "Keep at least one line under Your choice.", needLine: "A card needs at least one line.",
    out: "Sign out", account: "Delete my account", accountSure: "This deletes your account and every card, for good.", accountYes: "Delete everything", accountBack: "Keep my account", gone: "Your account and your cards are deleted.",
    problems: { card_stale: "This card was changed on another screen. This is the newest version.", card_limit: "You have 100 cards, which is the most we keep. Delete one first.", other: "That did not go through. Check your connection and try again." },
  },
  ar: {
    title: "كروتي", wait: "بنشوف الدخول", loading: "بنجيب كروتك", waiting: "ادخلي والكروت اللي لسه عاملاها هتتحفظ.",
    down: "مش عارفين نوصل للكروت المحفوظة دلوقتي. لسه تقدري تراجعي وعد.", again: "جربي تاني",
    empty: "لسه مفيش كروت. راجعي وعد، اختاري جملة، وبعدين دوسي احفظي لبعدين.", check: "راجعي وعد", saved: "اتحفظت.",
    seen: "اتعرضت قبل كده، فالنسخة دي مش هتتغير.", notSeen: "لسه ما اتعرضتش.", newer: "نسخة جديدة. بتبدأ باللي اتغير.",
    still: "ده حقيقي المرة دي؟", yes: "أيوه", no: "لأ، أو مش متأكدة", blocked: "فيه جملة في الكارت محتاجة ده يبقى حقيقي. غيّري الكارت قبل ما تعرضيه.",
    show: "اعرضي الكروت", change: "غيّري الكارت", remove: "امسحي", sure: "نمسح الكارت ده نهائي؟", sureYes: "امسحيه", back: "خليه",
    editHelp: "التغييرات دي ما بتتراجعش. اقريها تاني بنفسك.", editSeen: "النسخة القديمة اتعرضت، فدي هتبقى نسخة جديدة وهتبدأ باللي اتغير.",
    drop: "شيلي الجملة دي", save: "احفظي التغييرات", cancel: "إلغاء", choice: "سيبي جملة واحدة على الأقل تحت اختيارك.", needLine: "الكارت محتاج جملة واحدة على الأقل.",
    out: "اخرجي", account: "امسحي حسابي", accountSure: "ده هيمسح حسابك وكل الكروت نهائي.", accountYes: "امسحي كل حاجة", accountBack: "خلي حسابي", gone: "حسابك وكروتك اتمسحوا.",
    problems: { card_stale: "الكارت ده اتغير من شاشة تانية. دي أحدث نسخة.", card_limit: "عندك 100 كارت، وده أقصى عدد. امسحي واحد الأول.", other: "ما تمتش. شوفي الاتصال وجربي تاني." },
  },
} as const;
type Texts = (typeof T)["en" | "ar"];
type Problem = keyof Texts["problems"];
const problemOf = (e: unknown): Problem => (e instanceof Error && (e.message === "card_stale" || e.message === "card_limit") ? e.message : "other");

export function Cards() {
  const lang = useLang();
  const t = T[lang];
  const [api, setApi] = useState<Backend | null>(null);
  const [state, setState] = useState<"wait" | "out" | "loading" | "in" | "down">("wait");
  const [cards, setCards] = useState<SavedCard[]>([]);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [hasDraft, setHasDraft] = useState(false);
  const [note, setNote] = useState<"saved" | "gone" | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [showing, setShowing] = useState<SavedCard | null>(null);
  const [leaving, setLeaving] = useState(false);

  const open = useCallback(async (b: Backend) => {
    setState("loading"); setProblem(null);
    const raw = sessionStorage.getItem(DRAFT_KEY);
    const draft = parseDraft(raw);
    sessionStorage.removeItem(DRAFT_KEY); // taken first, so a second run cannot save it twice
    try {
      if (draft) { await saveDraft(b, draft); setNote("saved"); setHasDraft(false); }
    } catch (e) {
      if (raw) sessionStorage.setItem(DRAFT_KEY, raw);
      setProblem(problemOf(e));
    }
    try { setCards(await loadCards(b)); setState("in"); } catch { setState("down"); }
  }, []);

  const start = useCallback(async (resetting = false) => {
    setState("wait");
    try {
      const b = await backend();
      setApi(b);
      if (resetting) return setState("out"); // the link wins over whoever is signed in here
      const { data, error } = await b.auth.getSession();
      if (error) return setState("down");
      if (data.session) await open(b); else setState("out");
    } catch { setState("down"); }
  }, [open]);

  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const token = new URLSearchParams(location.search).get("token");
    if (token) { setResetToken(token); history.replaceState(null, "", "/cards"); } // keep it out of the address bar
    setHasDraft(parseDraft(sessionStorage.getItem(DRAFT_KEY)) !== null);
    void start(!!token);
  }, [start]);

  /** Runs one change, then shows what the database now holds. */
  async function run(action: (b: Backend) => Promise<unknown>): Promise<boolean> {
    if (!api) return false;
    setProblem(null); setNote(null);
    let failed: Problem | null = null;
    try { await action(api); } catch (e) { failed = problemOf(e); }
    try { setCards(await loadCards(api)); } catch { failed ??= "other"; }
    setProblem(failed);
    return !failed;
  }
  async function leave(all: boolean) {
    if (!api) return;
    setProblem(null);
    try { await (all ? deleteAccount(api) : api.auth.signOut()); } catch { return setProblem("other"); }
    setCards([]); setLeaving(false); setNote(all ? "gone" : null); setState("out");
  }

  if (showing) return <ChildCards card={showing.card} onClose={() => setShowing(null)} />;
  return (
    <div className="check mine">
      <h1>{t.title}</h1>
      <div role="status">
        {note && <p>{t[note]}</p>}
        {problem && <p className="problem">{t.problems[problem]}</p>}
        {(state === "wait" || state === "loading") && <p>{t[state]}</p>}
      </div>
      {state === "down" && <><p>{t.down}</p><p><button type="button" className="main" onClick={() => void start()}>{t.again}</button></p></>}
      {state === "out" && api && <>{hasDraft && <p>{t.waiting}</p>}<SignIn api={api} lang={lang} resetToken={resetToken} onDone={() => { setNote(null); setResetToken(null); void open(api); }} /></>}
      {state === "in" && <>
        {!cards.length && <><p>{t.empty}</p><p><Link className="main" href="/check">{t.check}</Link></p></>}
        <ul className="found">
          {cards.map((c) => (
            <Saved key={`${c.id}/${c.card.version}`} saved={c} t={t} lang={lang}
              show={async () => { if (await run((b) => markCardShown(b, c))) setShowing(c); }}
              change={(rows) => run((b) => { const n = fromEditable(rows); return changeCard(b, c, n.lines, n.needs); })}
              remove={() => run((b) => deleteCard(b, c.id))} />
          ))}
        </ul>
        <div className="other">
          <button type="button" onClick={() => void leave(false)}>{t.out}</button>
          {!leaving && <button type="button" className="quiet" onClick={() => setLeaving(true)}>{t.account}</button>}
        </div>
        {leaving && <div className="sure"><p>{t.accountSure}</p>
          <button type="button" className="danger" onClick={() => void leave(true)}>{t.accountYes}</button>
          <button type="button" onClick={() => setLeaving(false)}>{t.accountBack}</button>
        </div>}
      </>}
    </div>
  );
}

function Saved({ saved, t, lang, show, change, remove }: {
  saved: SavedCard; t: Texts; lang: "en" | "ar"; show: () => Promise<void>; change: (rows: EditableLine[]) => Promise<boolean>; remove: () => Promise<boolean>;
}) {
  const { card, needs } = saved;
  const original = toEditable(card.lines, needs);
  const [rows, setRows] = useState<EditableLine[] | null>(null);
  const [answers, setAnswers] = useState<Partial<Record<Support, boolean>>>({}); // asked again every evening, never saved
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const once = async (f: () => Promise<unknown>) => { setBusy(true); try { await f(); } finally { setBusy(false); } };

  const questions = supportsNeeded(card.lines, needs);
  const ready = questions.every((s) => answers[s] === true);
  const date = new Date(saved.savedAt).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB", { weekday: "long", day: "numeric", month: "long" });

  if (rows) {
    const kept = rows.filter((r) => r.line.trim());
    const why = !kept.length ? t.needLine : original.some((r) => r.section === "choice") && !kept.some((r) => r.section === "choice") ? t.choice : null;
    const next = fromEditable(rows).lines;
    const same = JSON.stringify(allLines(next)) === JSON.stringify(allLines(card.lines));
    return (
      <li className="editing">
        <p>{t.editHelp}{card.shownAt && ` ${t.editSeen}`}</p>
        {rows.map((r, i) => (
          <div className="offer" key={i}>
            <label><span>{HEADS[lang][r.section]}</span>
              <textarea dir="auto" rows={3} maxLength={600} value={r.line} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, line: e.target.value } : x)))} /></label>
            <button type="button" className="quiet" onClick={() => setRows(rows.filter((_, j) => j !== i))}>{t.drop}</button>
          </div>
        ))}
        {why && <p className="problem">{why}</p>}
        <div className="other">
          <button type="button" className="main" disabled={busy || !!why || same} onClick={() => void once(async () => { if (await change(rows)) setRows(null); })}>{t.save}</button>
          <button type="button" onClick={() => setRows(null)}>{t.cancel}</button>
        </div>
      </li>
    );
  }
  return (
    <li className={card.shownAt ? "keep" : ""}>
      <h2 className="small">{date}</h2>
      <dl>{(Object.keys(card.lines) as Section[]).filter((s) => card.lines[s].length).map((s) => (
        <div key={s}><dt>{HEADS[lang][s]}</dt>{card.lines[s].map((l) => <dd key={l} dir="auto">{l}</dd>)}</div>
      ))}</dl>
      <p>{card.shownAt ? t.seen : card.opening ? t.newer : t.notSeen}</p>
      {questions.length > 0 && <div className="questions">
        <p>{t.still}</p>
        {questions.map((s) => (
          <fieldset key={s}><legend>{SUPPORT_QUESTIONS[s][lang]}</legend>
            <button type="button" aria-pressed={answers[s] === true} onClick={() => setAnswers({ ...answers, [s]: true })}>{t.yes}</button>
            <button type="button" aria-pressed={answers[s] === false} onClick={() => setAnswers({ ...answers, [s]: false })}>{t.no}</button>
          </fieldset>
        ))}
        {questions.some((s) => answers[s] === false) && <p className="problem">{t.blocked}</p>}
      </div>}
      <div className="other">
        <button type="button" className="main" disabled={busy || !ready} onClick={() => void once(show)}>{t.show}</button>
        <button type="button" disabled={busy} onClick={() => { setAsking(false); setRows(original); }}>{t.change}</button>
        {!asking && <button type="button" className="quiet" disabled={busy} onClick={() => setAsking(true)}>{t.remove}</button>}
      </div>
      {asking && <div className="sure"><p>{t.sure}</p>
        <button type="button" className="danger" disabled={busy} onClick={() => void once(remove)}>{t.sureYes}</button>
        <button type="button" onClick={() => setAsking(false)}>{t.back}</button>
      </div>}
    </li>
  );
}
