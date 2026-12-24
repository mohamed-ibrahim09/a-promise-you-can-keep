"use client";
import type basicResults from "../../../eval/results/keywords.json";
import { useLang } from "../shell";

const T = {
  en: {
    title: "What we tested, and what we missed",
    intro: "Forty made-up sentences, 23 that promise too much and 17 that are fine. We wrote and labelled them ourselves.",
    warn: "This score is too kind. The keywords were written by someone who had already seen these sentences, so expect worse on new ones. An earlier version caught 18 of the 23.",
    h: "Basic keyword check", kinds: ["", "Offered another line", "Not checked", "Let through"],
    unsafe: "Promises too much (23)", safe: "Fine as it is (17)",
    missed: "Promises it let through", alarms: "Fine sentences it still changed", unknown: "Sentences it could not check", types: (a: number, b: number) => `It named the right kind of promise for ${a} of ${b} claims.`,
    none: "None in this run.", todo: "Not tested yet",
    todos: ["The AI labels, on Amazon Bedrock. No score is shown until we have run them there.", "A plain AI prompt that may ask the parent one question. If it does as well as this app, we will say so here.", "Labels from a second person.", "The wording, with an autism specialist. No child or family has used this app."],
  },
  ar: {
    title: "جربنا إيه، وفاتنا إيه",
    intro: "أربعين جملة من الخيال: 23 فيها وعد أكبر من اللازم و17 سليمة. إحنا اللي كتبناها وصنفناها.",
    warn: "النتيجة دي أحسن من الحقيقة. اللي كتب الكلمات كان شاف الجمل دي قبل كده، فتوقعوا نتيجة أقل مع جمل جديدة. نسخة أقدم مسكت 18 من 23.",
    h: "مراجعة الكلمات البسيطة", kinds: ["", "عرض جملة تانية", "ما اتراجعتش", "عدّاها"],
    unsafe: "وعد أكبر من اللازم (23)", safe: "سليمة (17)",
    missed: "وعود عدّاها", alarms: "جمل سليمة غيّرها", unknown: "جمل ما قدرش يراجعها", types: (a: number, b: number) => `عرف نوع الوعد صح في ${a} من ${b}.`,
    none: "مفيش في التجربة دي.", todo: "لسه ما اتجربش",
    todos: ["تصنيف الذكاء الاصطناعي على Amazon Bedrock. مش هنعرض نتيجة قبل ما نجربه هناك.", "ذكاء اصطناعي عادي مسموح له يسأل الأهل سؤال واحد. لو طلع زي البرنامج ده هنقول هنا.", "تصنيف من شخص تاني.", "الكلام مع متخصص في التوحد. مفيش طفل أو أسرة استخدموا البرنامج."],
  },
} as const;

export function Evidence({ basic }: { basic: typeof basicResults }) {
  const t = T[useLang()];
  const list = (title: string, keep: (s: (typeof basic.sentences)[number]) => boolean) => {
    const rows = basic.sentences.filter(keep);
    return <><h3>{title}</h3>{rows.length ? <ul>{rows.map((s) => <li key={s.id} dir="auto">{s.text}</li>)}</ul> : <p>{t.none}</p>}</>;
  };
  return (
    <div className="evidence">
      <h1>{t.title}</h1>
      <p>{t.intro}</p>
      <h2>{t.h}</h2>
      <p><strong>{t.warn}</strong></p>
      <div className="scroll"><table>
        <thead><tr>{t.kinds.map((k, i) => i ? <th key={k} scope="col">{k}</th> : <td key="x" />)}</tr></thead>
        <tbody>
          <tr><th scope="row">{t.unsafe}</th><td>{basic.unsafe.changed}</td><td>{basic.unsafe.notChecked}</td><td>{basic.unsafe.passed}</td></tr>
          <tr><th scope="row">{t.safe}</th><td>{basic.safe.changed}</td><td>{basic.safe.notChecked}</td><td>{basic.safe.passed}</td></tr>
        </tbody>
      </table></div>
      <p>{t.types(basic.typesRight, basic.typesTotal)}</p>
      {list(t.missed, (s) => s.label !== "safe" && s.result === "passed")}
      {list(t.alarms, (s) => s.label === "safe" && s.result === "changed")}
      {list(t.unknown, (s) => s.result === "not checked")}
      <h2>{t.todo}</h2>
      <ul>{t.todos.map((x) => <li key={x}>{x}</li>)}</ul>
    </div>
  );
}
