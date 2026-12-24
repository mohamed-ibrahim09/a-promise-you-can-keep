"use client";
import Link from "next/link";
import { useState } from "react";
import { EXAMPLES } from "@/ai/examples";
import { decide } from "@/core/rules";
import type { Lang, Support } from "@/core/types";
import { useLang } from "./shell";

const TIMES = ["7:00", "9:00", "9:20"] as const;
const ROOM = new Set<Support>(["ROOM_FREE"]);

const T = {
  en: {
    title: "The guests arrive at seven. What do you tell your child?",
    typed: ["I promise ", "the guests leave at nine", "."],
    who: "Only the guests can promise this.",
    offer: "You can promise this instead:", use: "Use this line", used: "Using this line",
    play: "Now play both evenings", playHelp: "Pick a time and see which promise still holds.",
    a: "If you say the first line", b: "If you say the second line",
    left: ["The guests are here. Nobody knows yet if this is true.", "It is nine. The guests are still talking.", "The guests are still here. The promise is broken."],
    right: ["The room is free, so this is already true.", "It is nine. The guests are still talking. Yousef can go to his room.", "The guests are still here. Yousef said goodbye and went to his room. The promise holds."],
    state: { wait: "Not known yet", strain: "About to break", broken: "Broken", holds: "Holds" },
    next: "Check a promise of your own", why: "Yousef is a made-up child. The app never writes its own sentences: it marks who can keep a promise, and offers a line written in advance.",
  },
  ar: {
    title: "الضيوف جايين الساعة سبعة. هتقولي إيه لابنك؟",
    typed: ["أوعدك إن ", "الضيوف هيمشوا الساعة تسعة", "."],
    who: "الضيوف بس هم اللي يقدروا يوعدوا بده.",
    offer: "ممكن توعديه بده بداله:", use: "استخدمي الجملة دي", used: "الجملة دي مختارة",
    play: "دلوقتي شوفي الليلتين", playHelp: "اختاري وقت وشوفي أنهي وعد لسه ماشي.",
    a: "لو قلتي الجملة الأولى", b: "لو قلتي الجملة التانية",
    left: ["الضيوف وصلوا. لسه محدش عارف ده هيحصل ولا لأ.", "الساعة تسعة. الضيوف لسه بيتكلموا.", "الضيوف لسه هنا. الوعد اتكسر."],
    right: ["الأوضة فاضية، يعني الجملة دي صح من دلوقتي.", "الساعة تسعة. الضيوف لسه بيتكلموا. يوسف يقدر يروح أوضته.", "الضيوف لسه هنا. يوسف قال مع السلامة وراح أوضته. الوعد لسه ماشي."],
    state: { wait: "لسه مش معروف", strain: "قرب يتكسر", broken: "اتكسر", holds: "لسه ماشي" },
    next: "راجعي وعد من عندك", why: "يوسف طفل من الخيال. البرنامج مش بيألف جمل: بيوضح مين يقدر يوفي بالوعد، ويعرض جملة مكتوبة من قبل كده.",
  },
} as const;

/** The same rules the checker uses, so the demo cannot drift from the product. */
function keptLine(lang: Lang) {
  const claim = EXAMPLES.find((e) => e.lang === lang)!.claims[0]!;
  const d = decide(claim, ROOM, { lang, parent: "f", child: "m" });
  if (d.kind !== "swap") throw new Error("the main example must be swapped");
  return d.sentence;
}

export function Evenings() {
  const lang = useLang();
  const t = T[lang];
  const [at, setAt] = useState(0);
  const [used, setUsed] = useState(false);
  const line = keptLine(lang);
  const first = t.typed.join("");
  const state = (["wait", "strain", "broken"] as const)[at]!;

  return (
    <>
      <section className="ask">
        <h1>{t.title}</h1>
        <p className="typed">{t.typed[0]}<mark>{t.typed[1]}</mark>{t.typed[2]}</p>
        <p className="who">{t.who}</p>
        <div className="offer">
          <p>{t.offer}</p>
          <p className="line">{line}</p>
          <button type="button" className="main" aria-pressed={used} onClick={() => setUsed(!used)}>{used ? t.used : t.use}</button>
        </div>
      </section>

      <section className="night" aria-labelledby="play">
        <h2 id="play">{t.play}</h2>
        <p>{t.playHelp}</p>
        <div className="times" role="group" aria-label={t.playHelp}>
          {TIMES.map((time, i) => (
            <button key={time} type="button" aria-pressed={at === i} onClick={() => setAt(i)}><bdi>{time}</bdi></button>
          ))}
        </div>
        <div className="pair" aria-live="polite">
          <article>
            <h3>{t.a}</h3>
            <div className={`promise ${state}`}>
              <p>{first}</p>
              {state === "broken" && <p className="half" aria-hidden="true">{first}</p>}
            </div>
            <p className="state">{t.state[state]}</p>
            <p>{t.left[at]}</p>
          </article>
          <article>
            <h3>{t.b}</h3>
            <div className="promise holds"><p>{line}</p></div>
            <p className="state">{t.state.holds}</p>
            <p>{t.right[at]}</p>
          </article>
        </div>
      </section>

      <section className="after">
        <p>{t.why}</p>
        <Link className="main" href="/check">{t.next}</Link>
      </section>
    </>
  );
}
