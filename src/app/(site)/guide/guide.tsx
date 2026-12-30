"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Lang } from "@/core/types";
import { guide as others } from "@/texts";
import type { Same } from "@/texts/shape";
import { useTexts } from "../../lang";
import { useMenu } from "../shell";

const OURS = {
  en: {
    lede: "What each page is for, and how to use it.", account: "Needs an account",
    pages: {
      "/moment": { when: "In a hard moment, at home or outside.", how: ["Write where you are and what your child is doing.", "An AI writes you a few short steps.", "Start with the first one, and skip what does not fit."] },
      "/check": { when: "Before you promise your child something.", how: ["Type the promise the way you would say it.", "See who can keep it, and say what is true this time.", "Put a line you can keep on the card."] },
      "/change": { when: "When something will be different, like a cancelled trip or a visit to the dentist.", how: ["Describe the change in your own words.", "Say what is true this time.", "Read every card first, and take out what does not fit."] },
      "/medicine": { when: "When more than one person gives the medicine. It is only a record, and it does not remind you.", how: ["Look at today's list first.", "Record the dose, then give it.", "If you are not sure, ask whoever was there."] },
      "/cards": { when: "To keep a card for another day.", how: ["Press \"Save for later\" when a card is ready.", "Before you show it, say again what is true this time.", "You can also send a guest a kind request by link."] },
    },
  },
  ar: {
    lede: "كل صفحة بتعمل إيه، {وتستخدميها|وتستخدمها} إزاي.", account: "لازم حساب",
    pages: {
      "/moment": { when: "لما يحصل موقف صعب، في البيت أو برّه.", how: ["احكي إنتوا فين، [وبنتك بتعمل|وطفلك بيعمل] إيه.", "الذكاء الاصطناعي هيكتب لك خطوات قصيرة.", "{ابدئي|ابدأ} بأول خطوة، {وسيبي|وسيب} اللي مش مناسب."] },
      "/check": { when: "قبل ما {توعدي|توعد} [بنتك|طفلك] بحاجة.", how: ["{اكتبي|اكتب} الوعد زي ما {هتقوليه|هتقوله}.", "{شوفي|شوف} مين يقدر يوفي بيه، {وجاوبي|وجاوب} إيه اللي صح المرة دي.", "{حطي|حط} على الكارت جملة {تقدري|تقدر} توفي بيها."] },
      "/change": { when: "لما حاجة هتتغير، زي خروجة اتلغت أو زيارة لدكتور الأسنان.", how: ["احكي التغيير بكلامك.", "{جاوبي|جاوب} إيه اللي صح المرة دي.", "{اقري|اقرا} كل كارت الأول، {وشيلي|وشيل} اللي مش مناسب."] },
      "/medicine": { when: "لما أكتر من حد بيدّي الدوا. ده تسجيل بس، ومش بيفكّر بالمواعيد.", how: ["{بصي|بص} على قايمة النهارده الأول.", "{سجلي|سجل} الجرعة، وبعدين اديها [لبنتك|لطفلك].", "لو مش {متأكدة|متأكد}، {اسألي|اسأل} اللي كان موجود."] },
      "/cards": { when: "علشان {تحتفظي|تحتفظ} بكارت ليوم تاني.", how: ["{دوسي|دوس} «حفظ لبعدين» لما الكارت يبقى جاهز.", "قبل ما {تعرضيه|تعرضه}، {جاوبي|جاوب} تاني إيه اللي صح المرة دي.", "ممكن كمان {تبعتي|تبعت} لضيف طلب لطيف بلينك."] },
    },
  },
} as const;
export type GuideTexts = Same<(typeof OURS)["en"]>;
const T: Readonly<Record<Lang, GuideTexts>> = { ...OURS, ...others };

type Page = keyof GuideTexts["pages"];
const PICTURES: Readonly<Record<Page, ReactNode>> = {
  "/moment": <><path className="hand" d="M12 18h76v50H48L28 86V68H12Z" /><path d="M41 37c0-13 19-13 19-1 0 8-9.5 7-9.5 14M50.5 58.5v.5" /></>,
  "/check": <><path className="hand" d="M20 12h60v76H20Z" /><path d="m34 50 12 12 21-25" /></>,
  "/change": <path d="M16 35h64M64 19l16 16-16 16M84 67H20M36 51 20 67l16 16" />,
  "/medicine": <><path className="hand" d="M28 36h44v52H28Z" /><path d="M34 12h32v14H34ZM39 26v10M61 26v10M50 52v20M40 62h20" /></>,
  "/cards": <><path d="M34 26V12h48v60H68" /><path className="hand" d="M18 26h50v62H18Z" /><path d="M31 46h24M31 62h24" /></>,
};
const ACCOUNT: readonly string[] = ["/medicine", "/cards"] satisfies Page[];

/** How to use the other pages, in the order of the menu and under the names they have there. */
export function Guide() {
  const t = useTexts(T), names = useMenu();
  return (
    <div className="guide">
      <h1>{names.find(([href]) => href === "/guide")?.[1]}</h1>
      <p className="lede">{t.lede}</p>
      <ul>{names.map(([href, name]) => {
        const page = t.pages[href as Page] as GuideTexts["pages"][Page] | undefined;
        return page && (
          <li key={href} className="slip">
            <svg className="picture" viewBox="0 0 100 100" aria-hidden="true">{PICTURES[href as Page]}</svg>
            <div><h2><Link href={href}>{name}</Link></h2><p>{page.when}</p>{ACCOUNT.includes(href) && <p className="fine">{t.account}</p>}</div>
            <ol>{page.how.map((step) => <li key={step}>{step}</li>)}</ol>
          </li>
        );
      })}</ul>
    </div>
  );
}
