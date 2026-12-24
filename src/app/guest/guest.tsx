"use client";
import { useEffect, useRef, useState } from "react";
import { ANSWERS, REQUEST_TEXT, type GuestAnswer, type GuestRequest } from "@/core/guest";
import { isLang, type Lang } from "@/core/langs";
import { guest } from "@/texts";
import type { Same } from "@/texts/shape";
import { KeepFocus } from "../keep-focus";
import { useSettings } from "../lang";

const OURS = {
  en: {
    title: "A small request before the visit", wait: "Opening the request", any: "Any answer is fine.",
    answers: { yes: "Yes", try: "I'll try", cant: "I can't this time" }, thanks: "Thank you. Your answer:", sent: "You can close this page.",
    gone: "This link does not work any more. Ask the person who sent it for a new one.", failed: "That did not go through. Check your connection and try again.", again: "Try again",
    keep: "We save only your answer. Whoever sent this link will see it.",
  },
  ar: {
    title: "طلب صغير قبل الزيارة", wait: "بنفتح الطلب", any: "أي رد مقبول.",
    answers: { yes: "حاضر", try: "هحاول", cant: "مش هقدر المرة دي" }, thanks: "شكرًا. الرد:", sent: "ممكن تقفلوا الصفحة.",
    gone: "اللينك ده ما بقاش شغال. اطلبوا لينك جديد من اللي بعته.", failed: "حصلت مشكلة. اتأكدوا من النت وجربوا تاني.", again: "جربوا تاني",
    keep: "بنحفظ الرد بس. اللي بعت اللينك هو اللي هيشوفه.",
  },
} as const;
export type GuestTexts = Same<(typeof OURS)["en"]>;
const T: Readonly<Record<Lang, GuestTexts>> = { ...OURS, ...guest };
interface Ask { request: GuestRequest; lang: Lang; answer: GuestAnswer | null }

/** What a guest sees: one request and three answers. Nothing about the child, and no way to the cards. */
export function Guest() {
  const { lang, showIn } = useSettings();
  const t = T[lang];
  const [ask, setAsk] = useState<Ask | null>(null);
  const [state, setState] = useState<"wait" | "ready" | "gone" | "failed">("wait");
  const [busy, setBusy] = useState(false);

  const token = useRef(""); // the answer goes to the request on the screen, even if the address changes
  async function call(answer?: GuestAnswer) {
    if (!answer) token.current = location.hash.slice(1);
    setBusy(true);
    try {
      // The secret is after the # sign, which browsers never send in the page address.
      const res = await fetch("/api/guest", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: token.current, answer }) });
      if (res.status === 404) return setState("gone");
      if (!res.ok) return setState("failed");
      const next = (await res.json()) as Ask;
      if (!answer) showIn(isLang(next.lang) ? next.lang : "en");
      setAsk(next); setState("ready");
    } catch { setState("failed"); } finally { setBusy(false); }
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const load = () => { setAsk(null); setState("wait"); void call(); };
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, []);

  return (
    <main className="guest">
      <title>{t.title}</title>
      <KeepFocus />
      <h1>{t.title}</h1>
      <div role="status">
        {state === "wait" && <p>{t.wait}</p>}
        {state === "gone" && <p>{t.gone}</p>}
        {state === "failed" && <p className="problem">{t.failed}</p>}
        {state === "ready" && ask?.answer && <><p className="request" tabIndex={-1} ref={(el) => { if (busy) el?.focus(); }}>{t.thanks} <strong>{t.answers[ask.answer]}</strong></p><p>{t.sent}</p></>}
      </div>
      {state === "failed" && !ask && <button type="button" className="main" disabled={busy} onClick={() => void call()}>{t.again}</button>}
      {ask && !ask.answer && <>
        <p className="request">{REQUEST_TEXT[ask.request][lang]}</p>
        <div className="answers">
          {ANSWERS.map((a) => <button key={a} type="button" disabled={busy} onClick={() => void call(a)}>{t.answers[a]}</button>)}
        </div>
        <p>{t.any} {t.keep}</p>
      </>}
    </main>
  );
}
