"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Lang } from "@/core/types";

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "en", setLang: () => {} });
export const useLang = () => useContext(Ctx).lang;

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}

const T = {
  en: { name: "A Promise You Can Keep", nav: [["/", "Two evenings"], ["/check", "Check a promise"], ["/change", "Explain a change"], ["/cards", "My cards"], ["/evidence", "Test results"]],
    other: "عربي", skip: "Skip to content", menu: "Pages",
    foot: "The wording is a draft. No autism specialist has reviewed it yet, so please do not use it with a child. Every name and story here is made up." },
  ar: { name: "وعد تقدري عليه", nav: [["/", "ليلتين"], ["/check", "راجعي وعد"], ["/change", "احكي عن تغيير"], ["/cards", "كروتي"], ["/evidence", "نتايج التجارب"]],
    other: "English", skip: "روح للمحتوى", menu: "الصفحات",
    foot: "الكلام هنا مسودة. لسه مفيش متخصص في التوحد راجعه، فمن فضلك متستخدموش مع طفل. كل الأسماء والحكايات هنا من الخيال." },
} as const;

export function Shell({ children }: { children: ReactNode }) {
  const { lang, setLang } = useContext(Ctx);
  const path = usePathname();
  const t = T[lang];
  const next: Lang = lang === "en" ? "ar" : "en";
  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <header className="top">
        <Link href="/" className="name">{t.name}</Link>
        <button type="button" className="lang" lang={next} onClick={() => setLang(next)}>{t.other}</button>
        <nav aria-label={t.menu}>
          {t.nav.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
      </header>
      <main id="main" tabIndex={-1}>{children}</main>
      <footer>{t.foot}</footer>
    </>
  );
}
