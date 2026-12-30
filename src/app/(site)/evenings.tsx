"use client";
import Link from "next/link";
import { useState } from "react";
import { EXAMPLES } from "@/ai/examples";
import { ANSWERS, guestLine, type GuestAnswer } from "@/core/guest";
import { decide } from "@/core/rules";
import { LANGS } from "@/core/langs";
import type { Lang, People, Support } from "@/core/types";
import { useSettings, useTexts } from "../lang";
import { Picture, Sentences } from "./check/child-cards";
import { House } from "./house";

const TIMES = ["7:00", "9:00", "9:20"] as const;
const ROOM = new Set<Support>(["ROOM_FREE"]);

const OURS = {
  en: {
    title: "The guests arrive at seven. What do you tell your child?",
    lede: "Before your child hears a promise, check who can really keep it.",
    typed: ["I promise ", "the guests leave at nine", "."], who: "Only the guests can promise this.", offer: "You can say this instead:",
    own: "Check a promise of your own", see: "See both evenings",
    play: "Same guests. Two evenings.", playHelp: "Pick a time and see which sentence is still true.",
    a: "If you say the first line", b: "If you say the second line",
    left: ["Nobody knows yet if this is true.", "It is nine. The guests are still talking.", "It was not true. Yousef is still waiting."],
    right: ["The room is ready, so this is already true.", "It is nine. Yousef goes up when he wants.", "Still true. Yousef is in his room."],
    state: { wait: "Not known yet", strain: "About to break", broken: "Broken", holds: "Holds" },
    point: "The guests did the same thing both evenings. Only your sentence was different.",
    askTitle: "What if you ask the guest first?",
    askHelp: "You can send a guest one kind request by link. Tap an answer to see what your child would hear.",
    request: "Could you use a quiet voice during the visit?",
    answers: { yes: "Yes", try: "I'll try", cant: "I can't this time" }, card: "Your child's card",
    same: "Whatever the guest answers, your child can still go to the room. That part comes from you.",
    why: "Yousef is a made-up child. When the AI is on, it only sorts what you type. It never writes a line. Our lines were all written in advance. You choose one, change it, or use your own words.",
  },
  ar: {
    title: "الضيوف جايين الساعة سبعة. {هتقولي|هتقول} إيه [لبنتك|لابنك]؟",
    lede: "قبل ما [بنتك تسمع|طفلك يسمع] وعد، {شوفي|شوف} مين اللي يقدر يوفي بيه.",
    typed: ["أوعدك إن ", "الضيوف هيمشوا الساعة تسعة", "."], who: "الضيوف بس هم اللي يقدروا يوعدوا بكده.", offer: "ممكن {تقولي|تقول} دي بدالها:",
    own: "{راجعي|راجع} وعد من عندك", see: "{شوفي|شوف} الليلتين",
    play: "نفس الضيوف. ليلتين.", playHelp: "{اختاري|اختار} وقت {وشوفي|وشوف} أنهي جملة لسه صح.",
    a: "لو {قلتي|قلت} الجملة الأولى", b: "لو {قلتي|قلت} الجملة التانية",
    left: ["لسه محدش عارف ده هيحصل ولا لأ.", "الساعة تسعة. الضيوف لسه بيتكلموا.", "ده ما حصلش. يوسف لسه مستني."],
    right: ["الأوضة جاهزة، يعني الجملة صح من دلوقتي.", "الساعة تسعة. يوسف يطلع وقت ما يحب.", "لسه صح. يوسف في أوضته."],
    state: { wait: "لسه مش معروف", strain: "قرب يتكسر", broken: "اتكسر", holds: "لسه صح" },
    point: "الضيوف عملوا نفس الحاجة في الليلتين. اللي اتغير هو جملتك بس.",
    askTitle: "طب لو {سألتي|سألت} الضيف الأول؟",
    askHelp: "ممكن {تبعتي|تبعت} للضيف طلب واحد لطيف في لينك. {دوسي|دوس} على رد {وشوفي|وشوف} [بنتك هتسمع|طفلك هيسمع] إيه.",
    request: "ممكن الصوت يبقى واطي وقت الزيارة؟",
    answers: { yes: "حاضر", try: "هحاول", cant: "مش هقدر المرة دي" }, card: "كارت [بنتك|طفلك]",
    same: "أيًا كان رد الضيف، [بنتك لسه تقدر تروح أوضتها|طفلك لسه يقدر يروح أوضته]. الجزء ده {منك إنتي|منك إنت}.",
    why: "يوسف طفل من الخيال. لما الذكاء الاصطناعي يكون شغال، بيصنف كلامك بس، ومش بيكتب أي جملة. الجمل بتاعتنا كلها مكتوبة من قبل كده. ممكن {تختاري|تختار} جملة، أو {تغيريها|تغيرها}، أو {تكتبي|تكتب} من عندك.",
  },
} as const;

/** The same rules the checker uses, so the demo cannot drift from the product. */
const T = Object.fromEntries(LANGS.map((l) => [l, l === "ar" ? OURS.ar : OURS.en])) as unknown as Readonly<Record<Lang, (typeof OURS)["en"]>>;
function keptLine(lang: "en" | "ar", people: People) {
  const claim = EXAMPLES.find((e) => e.lang === lang)!.claims[0]!;
  const d = decide(claim, ROOM, { lang, ...people });
  if (d.kind !== "swap") throw new Error("the main example must be swapped");
  return d.sentence;
}

export function Evenings() {
  const { lang: chosen, people } = useSettings(), lang = chosen === "ar" ? "ar" : "en";
  const t = useTexts(T);
  const [at, setAt] = useState(0);
  const [answer, setAnswer] = useState<GuestAnswer>("try");
  const line = keptLine(lang, people);
  const first = t.typed.join("");
  const state = (["wait", "strain", "broken"] as const)[at]!;

  return (
    <>
      <section className="hero">
        <div>
          <h1>{t.title}</h1>
          <p className="lede">{t.lede}</p>
          <p className="go"><Link className="main" href="/check">{t.own}</Link><a href="#play">{t.see}</a></p>
        </div>
        <div className="slips">
          <div className="slip"><p className="typed">{t.typed[0]}<mark>{t.typed[1]}</mark>{t.typed[2]}</p><p className="who">{t.who}</p></div>
          <div className="slip yours"><p>{t.offer}</p><p className="line"><Sentences line={line} /></p></div>
        </div>
      </section>

      <section className="night" aria-labelledby="play">
        <h2 id="play">{t.play}</h2>
        <p>{t.playHelp}</p>
        <div className="times" role="group" aria-label={t.playHelp}>
          {TIMES.map((time, i) => <button key={time} type="button" aria-pressed={at === i} onClick={() => setAt(i)}><bdi>{time}</bdi></button>)}
        </div>
        <p className="unseen" role="status">{`${TIMES[at]}. ${t.a}: ${t.state[state]}. ${t.b}: ${t.state.holds}.`}</p>
        <div className="pair">
          <article>
            <h3>{t.a}</h3>
            <div className={`promise ${state}`}><p>{first}</p>{state === "broken" && <p className="half" aria-hidden="true">{first}</p>}</div>
            <House at={at} place="guests" lit={false} />
            <p className={`state ${state}`}>{t.state[state]}</p>
            <p>{t.left[at]}</p>
          </article>
          <article>
            <h3>{t.b}</h3>
            <div className="promise holds"><p>{line}</p></div>
            <House at={at} place={(["guests", "stairs", "room"] as const)[at]!} lit />
            <p className="state holds">{t.state.holds}</p>
            <p>{t.right[at]}</p>
          </article>
        </div>
        <div className={at === 2 ? "point here" : "point"}><p>{t.point}</p><Link className="main" href="/check" tabIndex={at === 2 ? undefined : -1}>{t.own}</Link></div>
      </section>

      <section className="asking" aria-labelledby="asking">
        <div>
          <h2 id="asking">{t.askTitle}</h2>
          <p>{t.askHelp}</p>
          <p className="request">{t.request}</p>
          <div className="answers" role="group" aria-label={t.request}>
            {ANSWERS.map((a) => <button key={a} type="button" aria-pressed={answer === a} onClick={() => setAnswer(a)}>{t.answers[a]}</button>)}
          </div>
          <p>{t.same}</p>
        </div>
        <div className="mini" role="status">
          <p className="unseen">{t.card}</p>
          <Picture of="changes" />
          <p className="line"><Sentences line={guestLine("QUIET", answer, ROOM, { lang, ...people })!.sentence} /></p>
        </div>
      </section>

      <section className="after"><p>{t.why}</p></section>
    </>
  );
}
