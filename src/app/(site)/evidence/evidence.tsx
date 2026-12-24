"use client";
import type firstResults from "../../../../eval/results/keywords.json";
import { langOf, useLang } from "../../lang";

const T = {
  en: {
    title: "What we tested, and what we missed",
    intro: "Today the site uses a basic check that looks for certain words, because the AI is not available yet. So this is how the site you see really does.",
    blind: "New sentences: 100", blindHelp: "Made up and labelled by an AI that had not seen our rules, 50 in Arabic and 50 in English. We ran them once, with the rules this site uses now, and kept the result.",
    then: "An earlier set of 100, made the same way, let 1 of 50 through: \"Grandma won't try to kiss you this time\". We fixed that before this run. The check is careful, but it often has to say it does not know.",
    first: "First sentences: 40", firstHelp: "Written by us.", kind: "This score is too kind.", kindWhy: "Whoever wrote the rules had already seen these sentences.",
    unsafe: "Promise too much", safe: "Fine as they are", total: (n: number) => `${n} sentences`,
    good: { unsafe: "Offered an honest line", safe: "Kept, sometimes with a line added" }, unchecked: "Said \"not checked\"", bad: { unsafe: "Let through", safe: "Offered another line anyway" },
    lists: "Read the misses", missed: "Promises it let through", alarms: "Fine sentences it changed anyway", unknown: "Sentences it could not check", none: "None in this run.",
    attack: "Trying to break it", attackHelp: "Another AI wrote 168 sentences to trick the first version. 31 promises got past it, for example \"I'm sure the guests will leave at nine\". Each kind of trick that worked is now a test that runs before each update.",
    todo: "Not tested yet",
    todos: ["The AI labels, on Amazon Bedrock. No score is shown until we have run them there.", "A plain AI prompt that may ask the parent one question. If it does as well as this app, we will say so here.", "Labels from a second person. So far they come from us and from an AI.", "The wording, with an autism specialist. No child or family has used this app."],
  },
  ar: {
    title: "جربنا إيه، وفاتنا إيه",
    intro: "الموقع دلوقتي شغال بمراجعة بسيطة بتدور على كلمات معينة، لأن الذكاء الاصطناعي لسه مش متاح. يعني دي النتيجة الحقيقية للموقع اللي قدامك.",
    blind: "جمل جديدة: 100", blindHelp: "كتبها وصنفها ذكاء اصطناعي ما شافش القواعد بتاعتنا، 50 بالعربي و50 بالإنجليزي. جربناها مرة واحدة بالقواعد اللي شغالة دلوقتي، وسبنا النتيجة زي ما هي.",
    then: "قبلها 100 جملة تانية اتعملت بنفس الطريقة، عدّى منها وعد واحد من 50، وصلحناه قبل التجربة دي. المراجعة حذرة، بس كتير بتقول إنها مش عارفة.",
    first: "أول جمل: 40", firstHelp: "إحنا اللي كتبناها.", kind: "النتيجة دي أحسن من الحقيقة.", kindWhy: "اللي كتب القواعد كان شاف الجمل دي قبل كده.",
    unsafe: "وعد أكبر من اللازم", safe: "سليمة زي ما هي", total: (n: number) => `${n} جملة`,
    good: { unsafe: "عرض جملة صريحة", safe: "سابها، وأوقات زوّد عليها جملة" }, unchecked: "قال «ما راجعناهاش»", bad: { unsafe: "عدّاها", safe: "عرض جملة تانية برضه" },
    lists: "شوفي اللي فاتنا", missed: "وعود عدّاها", alarms: "جمل سليمة غيّرها برضه", unknown: "جمل ما قدرش يراجعها", none: "مفيش في التجربة دي.",
    attack: "حاولنا نكسره", attackHelp: "ذكاء اصطناعي تاني كتب 168 جملة علشان يخدع أول نسخة. 31 وعد عدّوا منها. كل نوع خدعة نجح بقى له اختبار بيشتغل قبل كل تحديث.",
    todo: "لسه ما اتجربش",
    todos: ["تصنيف الذكاء الاصطناعي على Amazon Bedrock. مش هنعرض نتيجة قبل ما نجربه هناك.", "ذكاء اصطناعي عادي مسموح له يسأل الأهل سؤال واحد. لو طلع زي البرنامج ده هنقول هنا.", "تصنيف من شخص تاني. لحد دلوقتي التصنيف مننا ومن ذكاء اصطناعي.", "الكلام مع متخصص في التوحد. مفيش طفل أو أسرة استخدموا البرنامج."],
  },
} as const;
type Row = { changed: number; notChecked: number; passed: number };
type Result = { unsafe: Row; safe: Row; sentences: { id: number; text: string; label: string; result: string }[] };
const fine = (l: string) => l === "safe" || l === "comfort";

export function Evidence({ blind, first }: { blind: Result; first: typeof firstResults }) {
  const lang = useLang();
  const t = T[lang];
  /** One square is one sentence, so the misses are as easy to see as the rest. */
  const squares = (kind: "unsafe" | "safe", r: Row) => {
    const parts = kind === "unsafe" ? [r.changed, r.notChecked, r.passed] : [r.passed, r.notChecked, r.changed];
    const names = [t.good[kind], t.unchecked, t.bad[kind]], looks = ["good", "unsure", "bad"];
    return (
      <div className="tally">
        <h3>{t[kind]}</h3>
        <p className="squares" aria-hidden="true">{parts.flatMap((n, i) => Array.from({ length: n }, (_, j) => <i key={`${i}/${j}`} className={looks[i]} />))}</p>
        <dl>{parts.map((n, i) => <div key={looks[i]}><dt><i className={looks[i]} aria-hidden="true" />{names[i]}</dt><dd>{n}</dd></div>)}</dl>
      </div>
    );
  };
  const list = (title: string, r: Result, keep: (s: Result["sentences"][number]) => boolean) => {
    const rows = r.sentences.filter(keep);
    return <><h4>{title}</h4>{rows.length ? (["en", "ar"] as const).map((l) => {
      const mine = rows.filter((s) => langOf(s.text) === l);
      return mine.length > 0 && <ul key={l} lang={l} dir={l === "ar" ? "rtl" : "ltr"}>{mine.map((s) => <li key={s.id}>{s.text}</li>)}</ul>;
    }) : <p>{t.none}</p>}</>;
  };
  const misses = (r: Result) => <details><summary>{t.lists}</summary>
    {list(t.missed, r, (s) => !fine(s.label) && s.result === "passed")}
    {list(t.alarms, r, (s) => fine(s.label) && s.result === "changed")}
    {list(t.unknown, r, (s) => s.result === "not checked")}
  </details>;
  return (
    <div className="evidence">
      <h1>{t.title}</h1>
      <p className="lede">{t.intro}</p>
      <section><h2>{t.blind}</h2><p>{t.blindHelp}</p><div className="tallies">{squares("unsafe", blind.unsafe)}{squares("safe", blind.safe)}</div><p>{t.then}</p>{misses(blind)}</section>
      <section><h2>{t.first}</h2><p>{t.firstHelp} <strong>{t.kind}</strong> {t.kindWhy}</p><div className="tallies">{squares("unsafe", first.unsafe)}{squares("safe", first.safe)}</div>{misses(first)}</section>
      <section><h2>{t.attack}</h2><p>{t.attackHelp}</p></section>
      <section><h2>{t.todo}</h2><ul className="plain">{t.todos.map((x) => <li key={x}>{x}</li>)}</ul></section>
    </div>
  );
}
