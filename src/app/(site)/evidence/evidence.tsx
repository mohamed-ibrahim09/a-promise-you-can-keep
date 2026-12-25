"use client";
import type firstResults from "../../../../eval/results/keywords.json";
import type { Lang } from "@/core/types";
import { evidence } from "@/texts";
import type { Same } from "@/texts/shape";
import { langOf, useLang } from "../../lang";

const OURS = {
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
    change: (n: number) => `Kinds of change: ${n} sentences`, changeHelp: "On \"Explain a change\", a basic check like this one picks the kind of change. We tried it on sentences it had not been written with, and changed no rule because of them.",
    notBlind: "This is not a blind test.", notBlindWhy: "The same AI wrote the sentences and the rules.",
    kinds: "How it did", picks: ["Every kind right", "Found nothing, so it asks the parent", "Missed one, or picked a wrong one"], nothing: "Sentences where it found nothing", wrongKind: "Sentences it got wrong",
    todo: "Not tested yet",
    todos: ["The AI labels and the kinds of change it picks, on Amazon Bedrock. No score is shown until we have run them there.", "\"What do I do?\": the steps the AI writes there. Nobody has read a real one yet, and no autism specialist has reviewed what we ask it to do.", "A plain AI prompt that may ask the parent one question. If it does as well as this app, we will say so here.", "Labels from a second person. So far they come from us and from an AI.", "The wording, with an autism specialist. No child or family has used this app.", "Medicine times, with a doctor or a pharmacist.", "The other nine languages, with people who grew up with them. An AI translated the site, and its basic check knows far fewer words there."],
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
    change: (n: number) => `أنواع التغيير: ${n} جملة`, changeHelp: "في «احكي عن تغيير»، مراجعة بسيطة زي دي بتختار نوع التغيير. جربناها على جمل القواعد ما اتكتبتش بيها، وما غيرناش ولا قاعدة بسببها.",
    notBlind: "دي مش تجربة محايدة.", notBlindWhy: "نفس الذكاء الاصطناعي كتب الجمل وكتب القواعد.",
    kinds: "النتيجة", picks: ["كل الأنواع صح", "ما لقاش حاجة، فبيسأل الأهل", "فاته نوع، أو اختار نوع غلط"], nothing: "جمل ما لقاش فيها حاجة", wrongKind: "جمل غلط فيها",
    todo: "لسه ما اتجربش",
    todos: ["تصنيف الذكاء الاصطناعي واختياره لنوع التغيير على Amazon Bedrock. مش هنعرض نتيجة قبل ما نجربه هناك.", "«أعمل إيه؟»: الخطوات اللي الذكاء الاصطناعي بيكتبها هناك. لسه محدش قرا رد حقيقي منه، ومفيش متخصص في التوحد راجع اللي بنطلبه منه.", "ذكاء اصطناعي عادي مسموح له يسأل الأهل سؤال واحد. لو طلع زي البرنامج ده هنقول هنا.", "تصنيف من شخص تاني. لحد دلوقتي التصنيف مننا ومن ذكاء اصطناعي.", "الكلام مع متخصص في التوحد. مفيش طفل أو أسرة استخدموا البرنامج.", "مواعيد الدوا مع دكتور أو صيدلي.", "التسع لغات التانية مع ناس اتربوا عليها. ذكاء اصطناعي هو اللي ترجم الموقع، والمراجعة البسيطة تعرف فيها كلمات أقل بكتير."],
  },
} as const;
export type EvidenceTexts = Same<(typeof OURS)["en"]>;
const T: Readonly<Record<Lang, EvidenceTexts>> = { ...OURS, ...evidence };
type Row = { changed: number; notChecked: number; passed: number };
type Result = { unsafe: Row; safe: Row; sentences: { id: number; text: string; label: string; result: string }[] };
interface ChangeRow { id: number; text: string; got: string[]; missed: string[]; extra: string[] }
const fine = (l: string) => l === "safe" || l === "comfort";

export function Evidence({ blind, first, changes }: { blind: Result; first: typeof firstResults; changes: ChangeRow[] }) {
  const lang = useLang();
  const t = T[lang];
  /** One square is one sentence, so the misses are as easy to see as the rest. */
  const tally = (title: string, parts: readonly number[], names: readonly string[]) => {
    const looks = ["good", "unsure", "bad"];
    return (
      <div className="tally">
        <h3>{title}</h3>
        <p className="squares" aria-hidden="true">{parts.flatMap((n, i) => Array.from({ length: n }, (_, j) => <i key={`${i}/${j}`} className={looks[i]} />))}</p>
        <dl>{parts.map((n, i) => <div key={looks[i]}><dt><i className={looks[i]} aria-hidden="true" />{names[i]}</dt><dd>{n}</dd></div>)}</dl>
      </div>
    );
  };
  const squares = (kind: "unsafe" | "safe", r: Row) =>
    tally(t[kind], kind === "unsafe" ? [r.changed, r.notChecked, r.passed] : [r.passed, r.notChecked, r.changed], [t.good[kind], t.unchecked, t.bad[kind]]);
  const list = <S extends { id: number; text: string }>(title: string, all: readonly S[], keep: (s: S) => boolean) => {
    const rows = all.filter(keep);
    return <><h4>{title}</h4>{rows.length ? (["en", "ar"] as const).map((l) => {
      const mine = rows.filter((s) => (langOf(s.text) === "ar") === (l === "ar"));
      return mine.length > 0 && <ul key={l} lang={l} dir={l === "ar" ? "rtl" : "ltr"}>{mine.map((s) => <li key={s.id}>{s.text}</li>)}</ul>;
    }) : <p>{t.none}</p>}</>;
  };
  const misses = (r: Result) => <details><summary>{t.lists}</summary>
    {list(t.missed, r.sentences, (s) => !fine(s.label) && s.result === "passed")}
    {list(t.alarms, r.sentences, (s) => fine(s.label) && s.result === "changed")}
    {list(t.unknown, r.sentences, (s) => s.result === "not checked")}
  </details>;
  const right = (s: ChangeRow) => !s.missed.length && !s.extra.length, nothing = (s: ChangeRow) => !right(s) && !s.got.length, wrong = (s: ChangeRow) => !right(s) && s.got.length > 0;
  return (
    <div className="evidence">
      <h1>{t.title}</h1>
      <p className="lede">{t.intro}</p>
      <section><h2>{t.blind}</h2><p>{t.blindHelp}</p><div className="tallies">{squares("unsafe", blind.unsafe)}{squares("safe", blind.safe)}</div><p>{t.then}</p>{misses(blind)}</section>
      <section><h2>{t.first}</h2><p>{t.firstHelp} <strong>{t.kind}</strong> {t.kindWhy}</p><div className="tallies">{squares("unsafe", first.unsafe)}{squares("safe", first.safe)}</div>{misses(first)}</section>
      <section><h2>{t.attack}</h2><p>{t.attackHelp}</p></section>
      <section><h2>{t.change(changes.length)}</h2><p>{t.changeHelp} <strong>{t.notBlind}</strong> {t.notBlindWhy}</p><div className="tallies">{tally(t.kinds, [right, nothing, wrong].map((is) => changes.filter(is).length), t.picks)}</div>
        <details><summary>{t.lists}</summary>{list(t.wrongKind, changes, wrong)}{list(t.nothing, changes, nothing)}</details></section>
      <section><h2>{t.todo}</h2><ul className="plain">{t.todos.map((x) => <li key={x}>{x}</li>)}</ul></section>
    </div>
  );
}
