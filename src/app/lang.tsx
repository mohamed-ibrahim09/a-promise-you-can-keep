"use client";
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { inForms } from "@/core/forms";
import { dirOf, GENDERED, isShown } from "@/core/langs";
import type { Lang, People } from "@/core/types";
import { people as others } from "@/texts";
import type { Same } from "@/texts/shape";

interface Ctx { lang: Lang; setLang: (l: Lang) => void; /** For this page only, not remembered. */ showIn: (l: Lang) => void; people: People; setPeople: (p: People) => void }
const Context = createContext<Ctx>({ lang: "en", setLang: () => {}, showIn: () => {}, people: { parent: "f", child: "m" }, setPeople: () => {} });
export const useLang = () => useContext(Context).lang;
export const useSettings = () => useContext(Context);
/** The texts of a page in the language of the site, said to this parent about this child. */
export function useTexts<T>(table: Readonly<Record<Lang, T>>): T {
  const { lang, people } = useSettings();
  return useMemo(() => (GENDERED.has(lang) ? inForms(table[lang], people) : table[lang]), [table, lang, people]);
}

export { langOf } from "@/core/work";

const store = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private window: just not remembered */ } },
};
const useEarlyEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [people, setPeopleState] = useState<People>({ parent: "f", child: "m" });
  useEarlyEffect(() => {
    const chosen = store.get("lang");
    if (isShown(chosen)) setLangState(chosen);
    const [parent, child] = (store.get("people") ?? "").split(",");
    if ((parent === "m" || parent === "f") && (child === "m" || child === "f")) setPeopleState({ parent, child });
  }, []);
  useEarlyEffect(() => {
    const d = document.documentElement;
    const chosen = store.get("lang");
    if (d.classList.contains("wait") && lang === "en" && isShown(chosen) && chosen !== "en") return; // the saved choice is about to apply
    d.lang = lang;
    d.dir = dirOf(lang);
    d.classList.remove("wait");
  }, [lang]);
  const value = useMemo<Ctx>(() => ({
    lang, setLang: (l) => { store.set("lang", l); setLangState(l); }, showIn: setLangState,
    people, setPeople: (p) => { store.set("people", `${p.parent},${p.child}`); setPeopleState(p); },
  }), [lang, people]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

const OURS = {
  en: { parent: "I am the", f: "mother", m: "father", child: "My child is a", girl: "girl", boy: "boy" },
  ar: { parent: "أنا", f: "الأم", m: "الأب", child: "طفلي", girl: "بنت", boy: "ولد" },
} as const;
export type PeopleTexts = Same<(typeof OURS)["en"]>;
const T: Readonly<Record<Lang, PeopleTexts>> = { ...OURS, ...others };
/** Arabic and Hindi lines change with who speaks and who listens. The others do not. */
export function PeoplePicker() {
  const { lang, people, setPeople } = useSettings();
  const t = T[lang];
  const pick = (name: "parent" | "child", f: string, m: string) => (
    <fieldset className="pick"><legend>{t[name]}</legend>
      {(["f", "m"] as const).map((g) => (
        <label key={g}><input type="radio" name={name} checked={people[name] === g} onChange={() => setPeople({ ...people, [name]: g })} />{g === "f" ? f : m}</label>
      ))}
    </fieldset>
  );
  return <div className="picks">{pick("parent", t.f, t.m)}{pick("child", t.girl, t.boy)}</div>;
}
