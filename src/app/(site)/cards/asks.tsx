"use client";
import { useCallback, useEffect, useState } from "react";
import { guestLine, REQUESTS, REQUEST_TEXT, sectionFor, supportsForRequest, type GuestAnswer, type GuestRequest } from "@/core/guest";
import { GENDERED, LANGS, NAMES, type Lang } from "@/core/langs";
import type { EditableLine } from "@/core/saved";
import { yes, type Answers } from "@/core/work";
import { createAsk, deleteAsk, loadAsks, type Ask, type Backend, type SavedCard } from "@/data/backend";
import { asks as others } from "@/texts";
import type { Same } from "@/texts/shape";
import { PeoplePicker, useSettings, useTexts } from "../../lang";
import { Questions } from "../../questions";
import { Sentences } from "../check/child-cards";

const OURS = {
  en: {
    title: "Ask a guest", help: "Send one kind request. The guest sees only the request, and answers with one tap. Nothing about your child is on the page.",
    which: "What would you like to ask?", inLang: "Language of the link", make: "Make a link", copy: "Copy the link", copied: "Copied", share: "Share", linkIs: "Your link",
    once: "Copy it now. We do not keep the link, so it is shown only once. It works for 3 days.", failed: "That did not go through. Check your connection and try again.", limit: "You have 10 open links, which is the most. Delete one first.",
    answers: { yes: "They said yes.", try: "They said they will try.", cant: "They can't this time." } as Record<GuestAnswer, string>, waiting: "No answer yet.", old: "No answer, and the link has ended.", refresh: "Look for answers",
    line: "Make a line for the card", remove: "Delete", back: "Close", need: "What is true this time?", hear: "Your child would hear:", to: "Put it on", fresh: "A new card", add: "Add to the card",
    same: "Whatever the guest answers, the part your child can count on comes from you.",
  },
  ar: {
    title: "{اسألي|اسأل} ضيف", help: "{ابعتي|ابعت} طلب واحد لطيف. الضيف بيشوف الطلب بس، ويرد بدوسة واحدة. مفيش أي حاجة عن [بنتك|طفلك] في الصفحة.",
    which: "الطلب إيه؟", inLang: "لغة اللينك", make: "عمل لينك", copy: "نسخ اللينك", copied: "اتنسخ", share: "مشاركة", linkIs: "اللينك",
    once: "{انسخيه|انسخه} دلوقتي. إحنا مش بنحفظ اللينك، فبيظهر مرة واحدة بس. شغال لمدة 3 أيام.", failed: "حصلت مشكلة. {اتأكدي|اتأكد} من النت {وجربي|وجرب} تاني.", limit: "عندك 10 لينكات شغالة، وده أقصى عدد. {امسحي|امسح} واحد الأول.",
    answers: { yes: "قال حاضر.", try: "قال هيحاول.", cant: "مش هيقدر المرة دي." } as Record<GuestAnswer, string>, waiting: "لسه مفيش رد.", old: "مفيش رد، واللينك خلص.", refresh: "{شوفي|شوف} الردود",
    line: "عمل جملة للكارت", remove: "مسح", back: "قفل", need: "إيه اللي صح المرة دي؟", hear: "[بنتك هتسمع|طفلك هيسمع]:", to: "تتحط على", fresh: "كارت جديد", add: "إضافة للكارت",
    same: "أيًا كان رد الضيف، الجزء اللي [بنتك تعتمد|طفلك يعتمد] عليه منك.",
  },
} as const;
export type AsksTexts = Same<(typeof OURS)["en"]>;
const T: Readonly<Record<Lang, AsksTexts>> = { ...OURS, ...others };

export function Asks({ api, cards, save }: { api: Backend; cards: readonly SavedCard[]; save: (line: EditableLine, to: SavedCard | null) => Promise<boolean> }) {
  const { lang } = useSettings();
  const t = useTexts(T);
  const [asks, setAsks] = useState<Ask[]>([]);
  const [request, setRequest] = useState<GuestRequest>("QUIET");
  const [linkLang, setLinkLang] = useState<Lang | null>(null);
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [problem, setProblem] = useState<"failed" | "limit" | null>(null);
  const [using, setUsing] = useState<string | null>(null);

  const load = useCallback(async () => { try { setAsks(await loadAsks(api)); } catch { setProblem("failed"); } }, [api]);
  useEffect(() => { void load(); }, [load]);
  async function act(f: () => Promise<unknown>) {
    setProblem(null);
    try { await f(); } catch (e) { setProblem(e instanceof Error && e.message === "ask_limit" ? "limit" : "failed"); }
    await load();
  }
  async function copy() { try { await navigator.clipboard.writeText(link); setCopied(true); } catch { setCopied(false); } }

  return (
    <section className="asks" aria-labelledby="asks">
      <h2 id="asks">{t.title}</h2>
      <p>{t.help}</p>
      <fieldset className="where"><legend>{t.which}</legend>
        {REQUESTS.map((r) => <label key={r}><input type="radio" name="request" checked={request === r} onChange={() => setRequest(r)} />{REQUEST_TEXT[r][lang]}</label>)}
      </fieldset>
      <label className="to">{t.inLang}
        <select value={linkLang ?? lang} onChange={(e) => setLinkLang(e.target.value as Lang)}>{LANGS.map((l) => <option key={l} value={l} lang={l}>{NAMES[l]}</option>)}</select></label>
      <p><button type="button" className="main" onClick={() => void act(async () => { setCopied(false); setLink(""); setLink(await createAsk(api, request, linkLang ?? lang)); })}>{t.make}</button></p>
      <div role="status">{problem && <p className="problem">{t[problem]}</p>}</div>
      {link && <div className="slip link"><label htmlFor="link">{t.linkIs}</label><input id="link" readOnly dir="ltr" value={link} onFocus={(e) => e.target.select()} />
        <p>{t.once}</p>
        <div className="other"><button type="button" className="main" onClick={() => void copy()}>{copied ? t.copied : t.copy}</button>
          {typeof navigator !== "undefined" && "share" in navigator && <button type="button" onClick={() => void navigator.share({ url: link }).catch(() => {})}>{t.share}</button>}</div>
      </div>}
      {asks.length > 0 && <><ul className="saved">
        {asks.map((a) => (
          <li key={a.id} className="slip">
            <p id={`ask-${a.id}`}>{REQUEST_TEXT[a.request][lang]}</p>
            <p className="head">{a.answer ? t.answers[a.answer] : a.open ? t.waiting : t.old}</p>
            {using === a.id ? <UseAnswer ask={a} cards={cards} t={t} save={save} close={() => setUsing(null)} />
              : <div className="other"><button type="button" aria-describedby={`ask-${a.id}`} onClick={() => setUsing(a.id)}>{t.line}</button>
                <button type="button" className="quiet" aria-describedby={`ask-${a.id}`} onClick={() => void act(() => deleteAsk(api, a.id))}>{t.remove}</button></div>}
          </li>
        ))}
      </ul><p><button type="button" className="quiet" onClick={() => void load()}>{t.refresh}</button></p></>}
    </section>
  );
}

function UseAnswer({ ask, cards, t, save, close }: { ask: Ask; cards: readonly SavedCard[]; t: AsksTexts; save: (line: EditableLine, to: SavedCard | null) => Promise<boolean>; close: () => void }) {
  const { lang, people } = useSettings();
  const [answers, setAnswers] = useState<Answers>({});
  const [to, setTo] = useState("");
  const [busy, setBusy] = useState(false);
  const made = guestLine(ask.request, ask.answer, yes(answers), { lang, ...people });
  const questions = supportsForRequest(ask.request).filter((s) => !made || s === made.support);
  return (
    <div className="questions">
      {GENDERED.has(lang) && <PeoplePicker />}
      <p>{t.need}</p>
      <Questions ask={questions} answers={answers} answer={(s, y) => setAnswers({ ...answers, [s]: y })} />
      {made && <>
        <p>{t.hear}</p>
        <p className="line"><Sentences line={made.sentence} /></p>
        <p>{t.same}</p>
        {cards.length > 0 && <label className="to">{t.to}
          <select value={to} onChange={(e) => setTo(e.target.value)}><option value="">{t.fresh}</option>
            {cards.map((c) => <option key={c.id} value={c.id}>{[...c.card.lines.changes, ...c.card.lines.ends, ...c.card.lines.stays, ...c.card.lines.choice][0]?.slice(0, 60)}</option>)}</select></label>}
      </>}
      <div className="other">
        {made && <button type="button" className="main" onClick={async () => {
          if (busy) return;
          setBusy(true);
          if (await save({ section: sectionFor(ask.request), line: made.sentence, need: made.support }, cards.find((c) => c.id === to) ?? null)) close();
          setBusy(false);
        }}>{t.add}</button>}
        <button type="button" onClick={close}>{t.back}</button>
      </div>
    </div>
  );
}
