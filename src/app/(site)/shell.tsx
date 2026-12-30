"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { NAMES, SHOWN, type Lang } from "@/core/langs";
import { shell } from "@/texts";
import type { Same } from "@/texts/shape";
import { KeepFocus } from "../keep-focus";
import { useSettings, useTexts } from "../lang";

const OURS = {
  en: { name: "As Promised", nav: [["/moment", "What do I do?"], ["/check", "Check a promise"], ["/change", "Explain a change"], ["/medicine", "Medicine times"], ["/cards", "My cards"], ["/guide", "Guide"]], tested: "What we tested, and what we missed",
    language: "Language", skip: "Skip to content", menu: "Pages",
    foot: "The wording is a draft. No autism specialist has reviewed it yet, so please do not use it with a child. Every name and story here is made up." },
  ar: { name: "زي ما اتفقنا", nav: [["/moment", "أعمل إيه؟"], ["/check", "{راجعي|راجع} وعد"], ["/change", "احكي عن تغيير"], ["/medicine", "مواعيد الدوا"], ["/cards", "كروتي"], ["/guide", "الدليل"]], tested: "جربنا إيه، وفاتنا إيه",
    language: "اللغة", skip: "على المحتوى على طول", menu: "الصفحات",
    foot: "الكلام هنا مسودة. لسه مفيش متخصص في التوحد راجعه، فبلاش استخدامه مع طفل. كل الأسماء والحكايات هنا من الخيال." },
} as const;
export type ShellTexts = Same<(typeof OURS)["en"]>;
const T: Readonly<Record<Lang, ShellTexts>> = { ...OURS, ...shell };
/** One story, one tool. The other pages still work at their own address, and Explain a change opens from My cards. */
const MENU: readonly string[] = ["/check", "/cards", "/guide"];
const HOME = { en: "Two evenings", ar: "ليلتين" };
/** Every page in the menu, with its name. */
export function useMenu(): readonly (readonly [string, string])[] {
  const { lang } = useSettings();
  return [["/", HOME[lang === "ar" ? "ar" : "en"]], ...useTexts(T).nav.filter(([href]) => MENU.includes(href))];
}
/** The name of any page, in the menu or not. */
export const usePageName = (href: string) => useTexts(T).nav.find(([h]) => h === href)?.[1];

/** One drawing per page, so the menu can be read at a glance. */
const ICONS: Record<string, string> = {
  "/": "M3 12 12 4l9 8M6 10v10h12V10M12 20v-5",
  "/moment": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 17h.01",
  "/check": "M5 4h14v16H5ZM8.5 12l2.5 2.5 4.5-5",
  "/change": "M4 8h13l-3-3M20 16H7l3 3",
  "/medicine": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2",
  "/cards": "M7 7h13v13H7ZM4 17V4h13",
  "/guide": "M12 6c-2-2-5-2-8-1v14c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1v14",
};

export function Shell({ children }: { children: ReactNode }) {
  const { lang, setLang } = useSettings();
  const path = usePathname();
  const t = useTexts(T), menu = useMenu();
  const here = path === "/evidence" ? t.tested : t.nav.find(([href]) => href === path)?.[1];
  return (
    <>
      <title>{here ? `${here} | ${t.name}` : t.name}</title>
      <KeepFocus />
      <a className="skip" href="#main">{t.skip}</a>
      <header className="top">
        <Link href="/" className="name">
          <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 15 16 5l11 10v13H5Z" /><path d="M16 28v-8" /></svg>{t.name}
        </Link>
        <label className="lang"><span className="unseen">{t.language}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c-5.4 5.2-5.4 12.8 0 18M12 3c5.4 5.2 5.4 12.8 0 18" /></svg>
          <select value={lang} onChange={(e) => setLang(e.target.value as Lang)}>{SHOWN.map((l) => <option key={l} value={l} lang={l}>{NAMES[l]}</option>)}</select>
        </label>
        <nav aria-label={t.menu}>
          {menu.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[href]} /></svg><span>{label}</span></Link>)}
        </nav>
      </header>
      <main id="main" tabIndex={-1}>{children}</main>
      <footer><p>{t.foot}</p><p><Link href="/evidence" aria-current={path === "/evidence" ? "page" : undefined}>{t.tested}</Link></p></footer>
    </>
  );
}
