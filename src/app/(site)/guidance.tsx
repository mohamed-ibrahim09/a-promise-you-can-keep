"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ABOUT_MAX, isRecent, parseAsked, type About, type Asked, type Guidance, type NoSteps } from "@/core/guidance";
import { GENDERED } from "@/core/langs";
import type { Lang } from "@/core/types";
import { langOf } from "@/core/work";
import { guidance as others } from "@/texts";
import type { Same } from "@/texts/shape";
import { GUIDANCE_WORK, keptAbout, keepAbout, tab } from "../draft";
import { PeoplePicker, useSettings, useTexts } from "../lang";

/** Longer than the other pages wait. They have simple rules to fall back on, and here there is only the AI. */
const MAX = 300, WAIT_MS = 24_000;
const OURS = {
  en: {
    title: "What do I do?", lede: "Say what is happening, and an AI writes you a few short steps.",
    danger: "If anyone is in danger, call your local emergency number first.",
    label: "Where are you, and what is your child doing?", go: "Get steps", busy: "Writing the steps", empty: "Say what is happening first.",
    left: (n: number) => (n >= 0 ? `${n} characters left` : `Too long by ${-n} characters.`),
    about: "About your child, if you want", calms: "What calms your child?", upsets: "What makes it harder?", keep: "Keep these two on this device",
    sent: "What you write here goes to Amazon Bedrock, so that the AI can answer. We do not store it. Please leave out names.",
    none: {
      off: "The AI is not available now, so this page cannot answer. We do not put a ready-made answer in its place.",
      danger: "Someone may be in danger. Call your local emergency number now, or ask a person near you to call. You can come back here later.",
      doctor: "This is a question for your child's doctor or pharmacist. This page does not answer about medicine, treatment or a diagnosis.",
      outside: "This page only helps with a hard moment with your child. Say where you are and what your child is doing.",
      unsafe: "The AI's answer did not pass our checks, so we are not showing it. Try saying it another way.",
    },
    result: "What you can do now", people: "For the people around you", later: "When it is calmer",
    by: "An AI wrote these steps for you. It can be wrong, and this is not a treatment plan. You know your child best, so skip what does not fit.",
    say: "Want to tell your child something? Check the sentence first.", again: "Edit what I wrote", fresh: "Another moment",
  },
  ar: {
    title: "أعمل إيه؟", lede: "احكي اللي بيحصل، والذكاء الاصطناعي هيكتب لك خطوات قصيرة.",
    danger: "لو فيه حد في خطر، {كلمي|كلم} رقم الطوارئ في بلدك الأول.",
    label: "إنتوا فين، [وبنتك بتعمل|وطفلك بيعمل] إيه؟", go: "اكتب لي خطوات", busy: "بيكتب الخطوات", empty: "احكي اللي بيحصل الأول.",
    left: (n: number) => (n >= 0 ? `باقي ${n} حرف` : `أطول من اللازم بـ ${-n} حرف.`),
    about: "عن [بنتك|طفلك]، لو {تحبي|تحب}", calms: "إيه اللي بيهدّي [بنتك|طفلك]؟", upsets: "إيه اللي بيضايق [بنتك|طفلك]؟", keep: "خلّي الإجابتين دول على الجهاز ده",
    sent: "اللي {بتكتبيه|بتكتبه} هنا بيروح Amazon Bedrock علشان الذكاء الاصطناعي يرد. إحنا مش بنحفظه. بلاش أسامي.",
    none: {
      off: "الذكاء الاصطناعي مش متاح دلوقتي، فالصفحة دي مش هتقدر ترد. ومش بنحط رد جاهز مكانه.",
      danger: "ممكن يكون فيه حد في خطر. {كلمي|كلم} رقم الطوارئ في بلدك دلوقتي، أو {اطلبي|اطلب} من حد جنبك يكلمهم. {وارجعي|وارجع} هنا بعدين.",
      doctor: "السؤال ده لدكتور [بنتك|طفلك] أو للصيدلي. الصفحة دي مش بترد على أسئلة عن الدوا أو العلاج أو التشخيص.",
      outside: "الصفحة دي للمواقف الصعبة مع [بنتك|طفلك] بس. احكي إنتوا فين، [وبنتك بتعمل|وطفلك بيعمل] إيه.",
      unsafe: "رد الذكاء الاصطناعي ما عدّاش من المراجعة بتاعتنا، فمش هنعرضه. {جربي|جرب} تحكي الموقف بطريقة تانية.",
    },
    result: "{تقدري تعملي|تقدر تعمل} إيه دلوقتي", people: "للناس اللي حواليكم", later: "لما الدنيا تهدى",
    by: "الخطوات دي كتبها لك ذكاء اصطناعي. ممكن يغلط، ودي مش خطة علاج. {إنتي|إنت} أدرى [ببنتك|بطفلك]، {فسيبي|فسيب} اللي مش مناسب.",
    say: "{عايزة تقولي|عايز تقول} حاجة [لبنتك|لطفلك]؟ {راجعي|راجع} الجملة الأول.", again: "تعديل اللي كتبته", fresh: "موقف تاني",
  },
} as const;
export type GuidanceTexts = Same<(typeof OURS)["en"]>;
const T: Readonly<Record<Lang, GuidanceTexts>> = { ...OURS, ...others };
const NOTHING: About = { calms: "", upsets: "" };

export function HardMoment() {
  const { lang, people } = useSettings();
  const t = useTexts(T);
  const [text, setText] = useState("");
  const [about, setAbout] = useState<About>(NOTHING);
  const [keep, setKeep] = useState(false);
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"" | "busy" | "empty" | NoSteps>("");
  const [off, setOff] = useState(false);
  const [found, setFound] = useState<Asked | null>(null);
  const [writing, setWriting] = useState(true); // the last steps are kept while the parent writes again
  const [jump, setJump] = useState(0);
  const latest = useRef(0); // a slow answer must not replace a newer one
  const heading = useRef<HTMLHeadingElement>(null), box = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const mine = keptAbout(), last = parseAsked(tab.get(GUIDANCE_WORK));
    const told = mine ?? last?.about;
    if (told) { setAbout(told); setKeep(!!mine); setOpen(!!(told.calms || told.upsets)); } // what will be sent is in plain sight
    if (last) setFound(last); // an older answer stays one press away
    if (last && isRecent(last)) { setText(last.text); setWriting(false); }
    // Said before anyone types: there is no other answer here than the AI's.
    fetch("/api/guidance", { signal: AbortSignal.timeout(WAIT_MS) }).then((r) => r.json()).then((s: { on?: unknown }) => setOff(s.on !== true)).catch(() => { /* asking will tell */ });
  }, []);
  /** A phone can keep this tab open for days. */
  useEffect(() => {
    const back = () => { if (document.visibilityState === "visible" && found && !writing && !isRecent(found)) { setText(""); setWriting(true); } };
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, [found, writing]);
  useEffect(() => { if (jump) { heading.current?.focus({ preventScroll: true }); window.scrollTo(0, 0); } }, [jump]);

  /** Kept on the device only while the box is ticked. */
  function tell(next: About, on = keep) { setAbout(next); setKeep(on); keepAbout(on ? next : null); }
  async function ask() {
    const mine = ++latest.current, saidIn = langOf(text, lang);
    setState("busy");
    let got: Guidance;
    try {
      const res = await fetch("/api/guidance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, lang: saidIn, ...about, ...people }), signal: AbortSignal.timeout(WAIT_MS) });
      if (!res.ok) throw new Error();
      got = (await res.json()) as Guidance;
    } catch { got = { kind: "off" }; }
    if (mine !== latest.current) return;
    if (got.kind !== "steps") return setState(got.kind);
    const asked: Asked = { text, lang: saidIn, about, steps: got.steps, at: Date.now() };
    tab.set(GUIDANCE_WORK, JSON.stringify(asked));
    setFound(asked); setState(""); setOff(false); setWriting(false); setJump((n) => n + 1);
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (state === "busy" || text.length > MAX) return;
    if (!text.trim()) { setState("empty"); return box.current?.focus(); }
    void ask();
  }
  function again() { setWriting(true); setTimeout(() => { window.scrollTo(0, 0); box.current?.focus(); }); }
  function startOver() { setFound(null); tab.drop(GUIDANCE_WORK); setText(""); again(); }

  const left = MAX - text.length;
  const lines = (list: readonly string[]) => list.map((line) => <li key={line} className="slip"><p className="line">{line}</p></li>);

  if (found && !writing) {
    const { now, people: around, later } = found.steps;
    const saidIn = { lang: found.lang, dir: found.lang === "ar" ? "rtl" : "ltr" };
    return (
      <div className="guidance">
        <div className="told">
          <h1 ref={heading} tabIndex={-1}>{t.result}</h1>
          <button type="button" className="quiet" onClick={startOver}>{t.fresh}</button>
        </div>
        <ol className="steps" {...saidIn}>{lines(now)}</ol>
        <p className="fine">{t.by}</p>
        <div className="aside">
          {around.length > 0 && <section><h2>{t.people}</h2><ul {...saidIn}>{lines(around)}</ul></section>}
          {later.length > 0 && <section><h2>{t.later}</h2><ul {...saidIn}>{lines(later)}</ul></section>}
        </div>
        <p className="alarm">{t.danger}</p>
        <p><Link href="/check">{t.say}</Link></p>
        <div className="told">
          <p dir="auto" lang={found.lang}>{found.text}</p>
          <button type="button" onClick={again}>{t.again}</button>
        </div>
      </div>
    );
  }
  const answer = state && state !== "busy" && state !== "empty" ? t.none[state] : null;
  return (
    <div className="guidance">
      <div className="typing">
        <h1>{t.title}</h1>
        <p className="lede">{t.lede}</p>
        <p className="alarm">{t.danger}</p>
        {off && state !== "off" && <p className="slip">{t.none.off}</p>}
        <form onSubmit={submit} noValidate>
          <label htmlFor="moment">{t.label}</label>
          <textarea ref={box} id="moment" dir="auto" lang={langOf(text, lang)} rows={3} value={text} aria-describedby="limit sent" aria-invalid={left < 0} onChange={(e) => { setText(e.target.value); setState((s) => (s === "busy" ? s : "")); }} />
          <p id="limit" className={left < 0 ? "problem" : left > 60 ? "unseen" : ""}>{t.left(left)}</p>
          {/* Right under the words, so that both are in sight above a phone's keyboard. What is optional comes after it. */}
          <button className="main" aria-disabled={state === "busy" || left < 0}>{state === "busy" ? t.busy : t.go}</button>
          {found && <button type="button" className="quiet" onClick={() => { latest.current++; setState(""); setText(found.text); setWriting(false); setJump((n) => n + 1); }}>{t.result}</button>}
          <div role="status">
            {state === "empty" && <p className="problem">{t.empty}</p>}
            {state === "busy" && <p className="unseen">{t.busy}</p>}
            {answer && <p className={state === "danger" ? "alarm" : "slip"}>{answer}</p>}
          </div>
          <details className="about" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}><summary>{t.about}</summary>
            {(["calms", "upsets"] as const).map((k) => <label key={k} className="to">{t[k]}<input dir="auto" maxLength={ABOUT_MAX} value={about[k]} onChange={(e) => tell({ ...about, [k]: e.target.value })} /></label>)}
            <label className="tick"><input type="checkbox" checked={keep} onChange={(e) => tell(about, e.target.checked)} />{t.keep}</label>
          </details>
          {(GENDERED.has(lang) || GENDERED.has(langOf(text, lang))) && <PeoplePicker />}
          <p id="sent" className="fine">{t.sent}</p>
        </form>
      </div>
    </div>
  );
}
