"use client";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { dayOf, daysBefore, FRESH_MS, givenAt, GIVERS, momentOf, NAME_MAX, parseTimes, slotsOn, timeOf, TIMES_MAX, tooEarly, type Dose, type Giver, type Medicine, type Slot } from "@/core/medicine";
import { HOUR12, LOCALES, type Lang } from "@/core/langs";
import { backend, deleteMedicine, loadMedicines, newPress, recordDose, removeDose, saveMedicine, type Backend } from "@/data/backend";
import { medicine as others } from "@/texts";
import type { Same } from "@/texts/shape";
import { lastGiver, rememberGiver } from "../../draft";
import { langOf, useLang, useTexts } from "../../lang";
import { SignIn } from "../cards/sign-in";

const OURS = {
  en: {
    title: "Medicine times", lede: "Record each dose here first, then give it. If someone already recorded it, you will see that here.",
    limits: "This is only a record. It does not remind you, and it never says how much to give or whether to give it. Ask your doctor or pharmacist about that. None of them has reviewed this page yet.",
    wait: "Checking sign-in", loading: "Getting your medicine times", down: "Medicine times cannot be reached right now, so we cannot tell you what was recorded.", again: "Try again",
    example: "An example", samples: ["Morning syrup", "Evening syrup"],
    today: "Today", yesterday: (n: number) => (n ? `Yesterday: ${n} not recorded` : "Yesterday: all recorded"), earlier: "Earlier this week, only what was recorded",
    checked: (at: string) => `Last checked at ${at}.`, old: (at: string) => `This is what was recorded at ${at}. Check again before giving anything.`, failed: (at: string) => `We could not check again. This is what was recorded at ${at}.`, refresh: "Check again",
    given: (who: string, at: string) => `Recorded: ${who}, ${at}`, missing: "Not recorded", coming: "Not recorded yet", moved: "This time was changed afterwards.",
    notSure: "\"Not recorded\" does not mean it was not given. If you are not sure, ask whoever was there.",
    record: "Record this dose", who: "Who gives it?", givers: { mother: "Mother", father: "Father", other: "Someone else" } as Record<Giver, string>, when: "At what time?", save: "Record it", cancel: "Cancel",
    remove: "Remove the record", sure: "Remove this record? The dose will show as not recorded.", sureYes: "Remove it", back: "Keep it", undo: "If the dose was not taken in the end, remove its record.",
    mine: "Your medicines", none: "No medicines yet. Add the first one, and its times show up here every day.", add: "Add a medicine", name: "What do you call it at home?", nameHelp: "A name everyone at home knows, like \"evening syrup\". It does not have to be the real one.",
    times: "At what time every day?", time: (n: number) => `Time ${n}`, addTime: "Another time", dropTime: "Take out", keep: "Save the medicine", change: "Change", drop: "Delete", dropSure: "Delete this medicine and every record of it?", dropYes: "Delete it",
    notes: { recorded: "Recorded.", removed: "The record is removed.", saved: "Saved.", dropped: "Deleted." },
    problems: {
      dose_recorded: "Stop. This dose is already recorded, so yours was not saved.", dose_changed: "Nothing was removed. This record was changed on another phone, so look at it again.", noWho: "Choose who gives it.", future: "That time has not come yet.", noName: "Give it a name.", noTime: "Choose at least one time.",
      medicine_limit: "You have 20 medicines, which is the most we keep. Delete one first.", medicine_missing: "This medicine was deleted on another phone.", medicine_name_taken: "You already have a medicine with this name. If this is a different one, give it another name.",
      dose_slot: "The times of this medicine were changed on another phone. This is the new list.", dose_time: "That time cannot be recorded. The clock on this phone may be wrong.", dose_limit: "This medicine has 12 records for this day, which is the most we keep.",
      unknown: "We do not know if that was saved. Check again before giving anything.", other: "That was not saved. Check your connection and try again.",
    },
    busy: "One moment", account: "To sign out or delete your account, go to", cards: "My cards",
  },
  ar: {
    title: "مواعيد الدوا", lede: "كل جرعة تتسجل هنا الأول، وبعدين تتدي. لو حد سبق وسجلها، هتظهر هنا.",
    limits: "ده تسجيل بس. مش بيفكّر بالمواعيد، ومش بيقول الجرعة قد إيه ولا تتدي ولا لأ. الأسئلة دي للدكتور أو الصيدلي، ولسه محدش منهم راجع الصفحة دي.",
    wait: "بنشوف الدخول", loading: "بنجيب مواعيد الدوا", down: "مش عارفين نوصل لمواعيد الدوا دلوقتي، فمش هنقدر نقول إيه اللي اتسجل.", again: "{جربي|جرب} تاني",
    example: "مثال", samples: ["شراب الصبح", "شراب بالليل"],
    today: "النهارده", yesterday: (n: number) => (n ? `امبارح: ${n} مش متسجلة` : "امبارح: كله متسجل"), earlier: "الأيام اللي قبلها، اللي اتسجل بس",
    checked: (at: string) => `آخر مراجعة الساعة ${at}.`, old: (at: string) => `ده اللي كان متسجل الساعة ${at}. لازم مراجعة تاني قبل أي جرعة.`, failed: (at: string) => `ما قدرناش نراجع تاني. ده اللي كان متسجل الساعة ${at}.`, refresh: "مراجعة تاني",
    given: (who: string, at: string) => `متسجلة: ${who}، ${at}`, missing: "مش متسجلة", coming: "لسه مش متسجلة", moved: "الميعاد ده اتغير بعدها.",
    notSure: "«مش متسجلة» مش معناها إنها ما اتدتش. لو فيه شك، الأحسن سؤال اللي كان موجود.",
    record: "تسجيل الجرعة", who: "مين بيديها؟", givers: { mother: "الأم", father: "الأب", other: "حد تاني" } as Record<Giver, string>, when: "الساعة كام؟", save: "تسجيل", cancel: "إلغاء",
    remove: "مسح التسجيل", sure: "نمسح التسجيل ده؟ الجرعة هتظهر إنها مش متسجلة.", sureYes: "أيوه، امسحوه", back: "خليه", undo: "لو الجرعة ما اتاخدتش في الآخر، تسجيلها لازم يتمسح.",
    mine: "الأدوية", none: "لسه مفيش أدوية. بعد إضافة أول واحد، مواعيده هتظهر هنا كل يوم.", add: "إضافة دوا", name: "اسمه إيه في البيت؟", nameHelp: "اسم كل اللي في البيت عارفينه، زي «شراب بالليل». مش لازم الاسم الحقيقي.",
    times: "الساعة كام كل يوم؟", time: (n: number) => `ميعاد ${n}`, addTime: "ميعاد تاني", dropTime: "حذف", keep: "حفظ الدوا", change: "تغيير", drop: "مسح", dropSure: "نمسح الدوا ده وكل تسجيل ليه؟", dropYes: "أيوه، امسحوه",
    notes: { recorded: "اتسجلت.", removed: "التسجيل اتمسح.", saved: "اتحفظ.", dropped: "اتمسح." },
    problems: {
      dose_recorded: "استنوا. الجرعة دي متسجلة قبل كده، فالتسجيل الجديد ما اتحفظش.", dose_changed: "ما اتمسحش حاجة. التسجيل ده اتغير من موبايل تاني، فمحتاج نظرة تاني.", noWho: "لازم اختيار مين بيديها.", future: "الساعة دي لسه ما جتش.", noName: "لازم اسم للدوا.", noTime: "لازم ميعاد واحد على الأقل.",
      medicine_limit: "عندك 20 دوا، وده أقصى عدد. لازم واحد يتمسح الأول.", medicine_missing: "الدوا ده اتمسح من موبايل تاني.", medicine_name_taken: "فيه دوا بالاسم ده خلاص. لو ده دوا تاني، محتاج اسم مختلف.",
      dose_slot: "مواعيد الدوا ده اتغيرت من موبايل تاني. دي القايمة الجديدة.", dose_time: "الساعة دي ما ينفعش تتسجل. ممكن ساعة الموبايل مش مظبوطة.", dose_limit: "الدوا ده له 12 تسجيل في اليوم ده، وده أقصى عدد.",
      unknown: "مش عارفين اتسجلت ولا لأ. لازم مراجعة تاني قبل أي جرعة.", other: "ما اتحفظش. ممكن المشكلة في النت، {جربي|جرب} تاني.",
    },
    busy: "لحظة واحدة", account: "تسجيل الخروج ومسح الحساب من", cards: "كروتي",
  },
} as const;
export type MedicineTexts = Same<(typeof OURS)["en"]>;
const T: Readonly<Record<Lang, MedicineTexts>> = { ...OURS, ...others };
type Texts = MedicineTexts;
type Problem = keyof Texts["problems"];
type Note = keyof Texts["notes"];
interface Data { medicines: Medicine[]; doses: Dose[]; at: Date }

const problemOf = (e: unknown): Problem => {
  const code = e instanceof Error ? e.message : "";
  return code === "dose_day" ? "dose_time" : Object.hasOwn(T.en.problems, code) ? (code as Problem) : "other";
};
const localeOf = (lang: Lang) => (lang === "ar" ? "ar-EG-u-nu-latn" : LOCALES[lang]);
const clock = (d: Date, lang: Lang) => d.toLocaleTimeString(localeOf(lang), { hour: "numeric", minute: "2-digit", hour12: HOUR12.has(lang) });
const date = (day: string, lang: Lang) => momentOf(day, "12:00").toLocaleDateString(localeOf(lang), { weekday: "long", day: "numeric", month: "long" });
/** The day is said only when it is not the day of the dose: the 23:30 dose given after midnight. */
const when = (d: Dose, lang: Lang) => { const at = new Date(d.givenAt), day = dayOf(at); return (day === d.day ? "" : `${date(day, lang)} `) + clock(at, lang); };
const keyOf = (s: Slot) => `${s.medicine.id}/${s.day}/${s.time}`;
const place = (s: Slot) => ({ medicine: s.medicine.id, day: s.day, slot: s.time });
const doseOf = (d: Data, s: Slot) => d.doses.find((x) => x.medicine === s.medicine.id && x.day === s.day && x.slot === s.time);
const holds = (d: Data, name: string, times: readonly string[], id?: string) => d.medicines.some((m) => (!id || m.id === id) && m.name === name && m.times.join() === times.join());
/** The free database sleeps when nobody asks, and can take a while to wake up. After this long, say so instead of waiting on. */
const WAIT_MS = 40_000;
const inTime = <R,>(work: Promise<R>) => new Promise<R>((yes, no) => {
  const late = setTimeout(() => no(new Error("unknown")), WAIT_MS);
  work.finally(() => clearTimeout(late)).then(yes, no);
});

export function MedicineTimes() {
  const lang = useLang(), t = useTexts(T);
  const [api, setApi] = useState<Backend | null>(null);
  const [state, setState] = useState<"wait" | "out" | "loading" | "in" | "down">("wait");
  const [data, setData] = useState<Data | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [failed, setFailed] = useState(false);
  const [note, setNote] = useState<Note | null>(null);
  /** Shown where it happened: at a dose, or at the list of medicines. */
  const [problem, setProblem] = useState<{ what: Problem; at: string } | null>(null);
  const [adding, setAdding] = useState(false);
  const [looking, setLooking] = useState(false);
  const latest = useRef(0); // a slow answer must not replace a newer one
  const heading = useRef<HTMLHeadingElement>(null), shelf = useRef<HTMLHeadingElement>(null);

  const load = useCallback(async (b: Backend) => {
    const mine = ++latest.current, asked = new Date();
    const got: Data = { ...(await inTime(loadMedicines(b, daysBefore(dayOf(asked), 6)))), at: asked };
    if (mine === latest.current) { setData(got); setNow(new Date()); setFailed(false); }
    return got;
  }, []);
  const refresh = useCallback(async (b: Backend) => {
    setLooking(true);
    try { await load(b); setProblem((p) => (p?.what === "unknown" ? null : p)); } catch { setFailed(true); } finally { setLooking(false); }
  }, [load]);
  const open = useCallback(async (b: Backend) => {
    setState("loading");
    try { await load(b); setState("in"); heading.current?.focus(); } catch { setState("down"); }
  }, [load]);
  const start = useCallback(async () => {
    setState("wait");
    try {
      const b = await backend();
      setApi(b);
      const { data: signedIn, error } = await b.auth.getSession();
      if (error) return setState("down");
      if (signedIn.session) await open(b); else setState("out");
    } catch { setState("down"); }
  }, [open]);
  const started = useRef(false);
  useEffect(() => { if (!started.current) { started.current = true; void start(); } }, [start]);

  // Whoever picks the phone up again sees what is recorded now. No checks in between: the free database sleeps when nobody asks.
  useEffect(() => {
    if (state !== "in" || !api) return;
    const look = () => { setNow(new Date()); if (document.visibilityState === "visible") void refresh(api); };
    const back = (e: PageTransitionEvent) => { if (e.persisted) look(); };
    const tick = setInterval(() => setNow(new Date()), 10_000);
    document.addEventListener("visibilitychange", look);
    window.addEventListener("pageshow", back);
    return () => { clearInterval(tick); document.removeEventListener("visibilitychange", look); window.removeEventListener("pageshow", back); };
  }, [state, api, refresh]);

  /** Runs one change, then shows what the database now holds. An answer can get lost on the way, so after a problem `made` finds out from there what happened. */
  async function run(at: string, action: (b: Backend) => Promise<unknown>, done: Note, made: (d: Data) => boolean | Problem): Promise<boolean> {
    if (!api) return false;
    setProblem(null); setNote(null);
    let wrong: Problem | null = null;
    try { await inTime(action(api)); } catch (e) { wrong = problemOf(e); }
    try {
      const got = await load(api);
      if (wrong) { const found = made(got); wrong = found === true ? null : found || wrong; }
    } catch { setFailed(true); if (wrong === "other") wrong = "unknown"; }
    if (wrong) setProblem({ what: wrong, at }); else setNote(done);
    return !wrong || wrong === "dose_recorded"; // the dose has its record, so there is nothing left to fill in
  }
  function record(s: Slot, at: Date, by: Giver) {
    const press = newPress();
    // Only the record of this very press is ours. Any other one means someone was first.
    return run(keyOf(s), (b) => recordDose(b, { ...place(s), at, by, press }), "recorded", (d) => { const x = doseOf(d, s); return !!x && (x.press === press || "dose_recorded"); });
  }
  /** The record on this screen, and no other: someone may have removed it and made a new one meanwhile. */
  function remove(s: Slot, seen: Dose) {
    return run(keyOf(s), (b) => removeDose(b, seen), "removed", (d) => { const x = doseOf(d, s); return !x || (x.press !== seen.press && "dose_changed"); });
  }
  /** A form that closes takes the focus with it, so the list gets it. */
  async function onShelf(action: (b: Backend) => Promise<unknown>, done: Note, made: (d: Data) => boolean, next = shelf) {
    const ok = await run("mine", action, done, made);
    if (ok) setTimeout(() => next.current?.focus());
    return ok;
  }

  const today = dayOf(now), on = (n: number) => (data ? slotsOn(daysBefore(today, n), today, data.medicines, data.doses) : []);
  const yesterday = on(1), missing = yesterday.filter((s) => !s.dose).length;
  const earlier = [2, 3, 4, 5, 6].map((n) => on(n).filter((s) => s.dose)).filter((list) => list.length);
  const old = !!data && now.getTime() - data.at.getTime() > FRESH_MS;
  // After midnight, the last doses of the evening belong to yesterday. The list stays open once it is, so a record made there can be seen.
  const [lastNight, setLastNight] = useState(false), late = missing > 0 && now.getHours() < 5;
  useEffect(() => { if (late) setLastNight(true); }, [late]);
  const list = (slots: readonly Slot[]) => <ol className="doses">{slots.map((s) => (
    <Row key={keyOf(s)} slot={s} t={t} now={now} problem={problem?.at === keyOf(s) ? problem.what : null}
      record={(at, by) => record(s, at, by)} remove={(seen) => remove(s, seen)} />
  ))}</ol>;
  // A dose can leave the list when its times are changed on another phone. Its message then stays at the top.
  const lost = problem && problem.at !== "mine" && ![...on(0), ...yesterday].some((s) => keyOf(s) === problem.at);

  return (
    <div className="medicine">
      <div className="told"><h1 ref={heading} tabIndex={-1}>{t.title}</h1><p className="lede">{t.lede}</p></div>
      <div role="status">
        {note && <p className="unseen">{t.notes[note]}</p>}
        {(state === "wait" || state === "loading") && <p>{t[state]}</p>}
      </div>
      <div role="alert">{lost && <p className="problem">{t.problems[problem.what]}</p>}</div>
      {state === "down" && <><p>{t.down}</p><p><button type="button" className="main" onClick={() => void start()}>{t.again}</button></p></>}
      {state === "out" && api && <div className="gate two">
        <SignIn api={api} resetToken={null} isNew={false} onDone={() => void open(api)} />
        <Example t={t} lang={lang} />
      </div>}
      {state === "in" && data && api && <div className={data.medicines.length ? "board" : "board first"}>
        {data.medicines.length > 0 && <section aria-labelledby="today">
          <h2 id="today">{t.today} <span>{date(today, lang)}</span></h2>
          <div className={old || failed ? "checked old" : "checked"} role="status">
            <p>{(failed ? t.failed : old ? t.old : t.checked)(clock(data.at, lang))}</p>
            <button type="button" className={old || failed ? "main" : "quiet"} onClick={() => void refresh(api)}>{looking ? t.busy : t.refresh}</button>
          </div>
          {list(on(0))}
          <p className="fine">{t.notSure} {t.undo}</p>
          {yesterday.length > 0 && <details open={lastNight}><summary>{t.yesterday(missing)}</summary>{list(yesterday)}</details>}
          {earlier.length > 0 && <details><summary>{t.earlier}</summary>
            {earlier.map((slots) => <div key={slots[0]!.day} className="past"><h3>{date(slots[0]!.day, lang)}</h3>
              <ul>{slots.map((s) => <li key={keyOf(s)}><bdi>{s.medicine.name}</bdi> <span>{clock(momentOf(s.day, s.time), lang)}</span> <span>{t.given(t.givers[s.dose!.givenBy], when(s.dose!, lang))}</span></li>)}</ul></div>)}
          </details>}
        </section>}
        <section className="slip shelf" aria-labelledby="mine">
          <h2 id="mine" ref={shelf} tabIndex={-1}>{t.mine}</h2>
          {!data.medicines.length && <p>{t.none}</p>}
          {data.medicines.length > 0 && <ul>{data.medicines.map((m) => <Owned key={m.id} medicine={m} t={t} lang={lang}
            save={(name, times) => onShelf((b) => saveMedicine(b, m.id, name, times), "saved", (d) => holds(d, name, times, m.id))}
            drop={() => onShelf((b) => deleteMedicine(b, m.id), "dropped", (d) => !d.medicines.some((x) => x.id === m.id))} />)}</ul>}
          {adding || !data.medicines.length
            ? <Editor t={t} medicine={null} save={async (name, times) => { const ok = await onShelf((b) => saveMedicine(b, null, name, times), "saved", (d) => holds(d, name, times), heading); if (ok) setAdding(false); return ok; }} cancel={data.medicines.length ? () => setAdding(false) : null} />
            : <p><button type="button" onClick={() => setAdding(true)}>{t.add}</button></p>}
          <div role="alert">{problem?.at === "mine" && <p className="problem">{t.problems[problem.what]}</p>}</div>
        </section>
      </div>}
      <p className="fine">{t.limits}</p>
      {state === "in" && <p className="fine">{t.account} <Link href="/cards">{t.cards}</Link>.</p>}
    </div>
  );
}

const Tick = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 13 5 5 9-11" /></svg>;

function Row({ slot, t, now, problem, record, remove }: { slot: Slot; t: Texts; now: Date; problem: Problem | null; record: (at: Date, by: Giver) => Promise<boolean>; remove: (seen: Dose) => Promise<boolean> }) {
  const lang = useLang(), id = useId();
  const { medicine, day, time, dose } = slot;
  const refused = problem === "dose_recorded"; // so there is a record, even when the new list has not arrived
  const [doing, setDoing] = useState<"" | "record" | "remove">("");
  const [busy, setBusy] = useState(false);
  const [by, setBy] = useState<Giver | null>(null), [at, setAt] = useState("");
  const [wrong, setWrong] = useState<"noWho" | "future" | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const shut = () => { setDoing(""); setTimeout(() => button.current?.focus()); };
  const once = async (f: () => Promise<boolean>) => { if (busy) return; setBusy(true); try { if (await f()) shut(); } finally { setBusy(false); } };
  // Someone else recorded, removed or replaced it meanwhile: whatever was open here no longer fits.
  const held = dose?.press;
  useEffect(() => setDoing(""), [held]);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!by) return setWrong("noWho");
    const moment = givenAt(day, time, at, new Date());
    if (!moment) return setWrong("future");
    setWrong(null); rememberGiver(by);
    void once(() => record(moment, by));
  }
  return (
    <li className={`slip dose${dose ? " given" : ""}${refused ? " refused" : ""}`}>
      <p className="clock">{clock(momentOf(day, time), lang)}</p>
      <div>
        <p className="what" id={id} lang={langOf(medicine.name, lang)}><bdi>{medicine.name}</bdi></p>
        {dose ? <p className="on"><Tick />{t.given(t.givers[dose.givenBy], when(dose, lang))}</p> : !refused && <p>{momentOf(day, time) > now ? t.coming : t.missing}</p>}
        {!medicine.times.includes(time) && <p className="fine">{t.moved}</p>}
      </div>
      {!doing && (dose
        ? <button ref={button} type="button" className="quiet" aria-describedby={id} onClick={() => setDoing("remove")}>{t.remove}</button>
        : !refused && !tooEarly(day, time, now) && <button ref={button} type="button" className={momentOf(day, time) > now ? "" : "main"} aria-describedby={id} onClick={() => { setBy(lastGiver()); setAt(timeOf(new Date())); setWrong(null); setDoing("record"); }}>{t.record}</button>)}
      {doing === "record" && !dose && <form className="more" onSubmit={submit} noValidate aria-describedby={id}>
        <fieldset className="pick"><legend>{t.who}</legend>
          {GIVERS.map((g, i) => <label key={g}><input type="radio" name={`${id}w`} autoFocus={by ? g === by : i === 0} checked={by === g} onChange={() => { setBy(g); setWrong(null); }} />{t.givers[g]}</label>)}
        </fieldset>
        <label className="at">{t.when}<input type="time" value={at} onChange={(e) => { setAt(e.target.value); setWrong(null); }} /></label>
        <div role="status">{wrong && <p className="problem">{t.problems[wrong]}</p>}{busy && <p className="unseen">{t.busy}</p>}</div>
        <div className="other"><button className="main" aria-disabled={busy}>{busy ? t.busy : t.save}</button><button type="button" onClick={shut}>{t.cancel}</button></div>
      </form>}
      {doing === "remove" && dose && <div className="more sure"><p>{t.sure}</p>
        <button type="button" className="danger" onClick={() => void once(() => remove(dose))}>{busy ? t.busy : t.sureYes}</button>
        <button type="button" autoFocus onClick={shut}>{t.back}</button>
      </div>}
      <div role="alert" className="more">{problem && <p className="problem">{t.problems[problem]}</p>}</div>
    </li>
  );
}

function Owned({ medicine, t, lang, save, drop }: { medicine: Medicine; t: Texts; lang: Lang; save: (name: string, times: string[]) => Promise<boolean>; drop: () => Promise<boolean> }) {
  const [doing, setDoing] = useState<"" | "change" | "drop">("");
  const [busy, setBusy] = useState(false);
  const id = useId();
  if (doing === "change") return <li><Editor t={t} medicine={medicine} save={async (name, times) => { const ok = await save(name, times); if (ok) setDoing(""); return ok; }} cancel={() => setDoing("")} /></li>;
  return (
    <li>
      <p className="what" id={id} lang={langOf(medicine.name, lang)}><bdi>{medicine.name}</bdi></p>
      <p>{medicine.times.map((x) => clock(momentOf("2026-01-01", x), lang)).join(lang === "ar" ? "، " : lang === "zh" ? "、" : ", ")}</p>
      {doing === "drop"
        ? <div className="sure"><p>{t.dropSure}</p>
          <button type="button" className="danger" onClick={async () => { if (busy) return; setBusy(true); await drop(); setBusy(false); }}>{busy ? t.busy : t.dropYes}</button>
          <button type="button" autoFocus onClick={() => setDoing("")}>{t.back}</button></div>
        : <div className="other"><button type="button" className="quiet" aria-describedby={id} onClick={() => setDoing("change")}>{t.change}</button>
          <button type="button" className="quiet" aria-describedby={id} onClick={() => setDoing("drop")}>{t.drop}</button></div>}
    </li>
  );
}

function Editor({ t, medicine, save, cancel }: { t: Texts; medicine: Medicine | null; save: (name: string, times: string[]) => Promise<boolean>; cancel: (() => void) | null }) {
  const id = useId();
  const [name, setName] = useState(medicine?.name ?? "");
  const [times, setTimes] = useState<string[]>([...(medicine?.times ?? [""])]);
  const [wrong, setWrong] = useState<"noName" | "noTime" | null>(null);
  const [busy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (wrong) form.current?.querySelector<HTMLInputElement>(wrong === "noName" ? "[type=text]" : "[type=time]")?.focus(); }, [wrong]);
  const set = (i: number, value: string) => { setTimes(times.map((x, j) => (j === i ? value : x))); setWrong(null); };
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!name.trim()) return setWrong("noName");
    const ready = parseTimes(times);
    if (!ready) return setWrong("noTime");
    setBusy(true);
    try { await save(name.trim(), ready); } finally { setBusy(false); }
  }
  return (
    <form ref={form} className="editor" onSubmit={submit} noValidate>
      <label htmlFor={`${id}n`}>{t.name}</label>
      <input id={`${id}n`} type="text" dir="auto" autoFocus={!!cancel} maxLength={NAME_MAX} value={name} aria-invalid={wrong === "noName"} aria-describedby={`${id}h`} onChange={(e) => { setName(e.target.value); setWrong(null); }} />
      <p id={`${id}h`} className="fine">{t.nameHelp}</p>
      <fieldset><legend>{t.times}</legend>
        {times.map((x, i) => <p key={i}><input type="time" aria-label={t.time(i + 1)} aria-invalid={wrong === "noTime"} value={x} onChange={(e) => set(i, e.target.value)} />
          {times.length > 1 && <button type="button" className="quiet" aria-label={`${t.dropTime}, ${t.time(i + 1)}`} onClick={() => setTimes(times.filter((_, j) => j !== i))}>{t.dropTime}</button>}</p>)}
        {times.length < TIMES_MAX && <button type="button" className="quiet" onClick={() => setTimes([...times, ""])}>{t.addTime}</button>}
      </fieldset>
      <div role="status">{wrong && <p className="problem">{t.problems[wrong]}</p>}{busy && <p className="unseen">{t.busy}</p>}</div>
      <div className="other"><button className="main" aria-disabled={busy}>{busy ? t.busy : t.keep}</button>{cancel && <button type="button" onClick={cancel}>{t.cancel}</button>}</div>
    </form>
  );
}

/** What the page looks like in use, for someone who has not signed in. */
function Example({ t, lang }: { t: Texts; lang: Lang }) {
  const at = (time: string) => clock(momentOf("2026-01-01", time), lang);
  return (
    <section aria-labelledby="example"><h2 className="small" id="example">{t.example}</h2>
      <ol className="doses">
        <li className="slip dose given"><p className="clock">{at("08:00")}</p><div><p className="what">{t.samples[0]}</p><p className="on"><Tick />{t.given(t.givers.mother, at("08:05"))}</p></div></li>
        <li className="slip dose"><p className="clock">{at("20:00")}</p><div><p className="what">{t.samples[1]}</p><p>{t.coming}</p></div></li>
      </ol>
    </section>
  );
}
