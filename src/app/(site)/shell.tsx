"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LANGS, NAMES, type Lang } from "@/core/langs";
import { shell } from "@/texts";
import type { Same } from "@/texts/shape";
import { KeepFocus } from "../keep-focus";
import { useSettings, useTexts } from "../lang";

const OURS = {
  en: { name: "As Promised", nav: [["/", "What do I do?"], ["/check", "Check a promise"], ["/change", "Explain a change"], ["/medicine", "Medicine times"], ["/cards", "My cards"], ["/guide", "Guide"]], tested: "What we tested, and what we missed",
    language: "Language", skip: "Skip to content", menu: "Pages",
    foot: "The wording is a draft. No autism specialist has reviewed it yet, so please do not use it with a child. Every name and story here is made up." },
  ar: { name: "زي ما اتفقنا", nav: [["/", "أعمل إيه؟"], ["/check", "{راجعي|راجع} وعد"], ["/change", "احكي عن تغيير"], ["/medicine", "مواعيد الدوا"], ["/cards", "كروتي"], ["/guide", "الدليل"]], tested: "جربنا إيه، وفاتنا إيه",
    language: "اللغة", skip: "على المحتوى على طول", menu: "الصفحات",
    foot: "الكلام هنا مسودة. لسه مفيش متخصص في التوحد راجعه، فبلاش استخدامه مع طفل. كل الأسماء والحكايات هنا من الخيال." },
} as const;
export type ShellTexts = Same<(typeof OURS)["en"]>;
const T: Readonly<Record<Lang, ShellTexts>> = { ...OURS, ...shell };
/** Every page in the menu, with its name. */
export const useMenu = (): readonly (readonly [string, string])[] => useTexts(T).nav;

export function Shell({ children }: { children: ReactNode }) {
  const { lang, setLang } = useSettings();
  const path = usePathname();
  const t = useTexts(T);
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
          <select value={lang} onChange={(e) => setLang(e.target.value as Lang)}>{LANGS.map((l) => <option key={l} value={l} lang={l}>{NAMES[l]}</option>)}</select>
        </label>
        <nav aria-label={t.menu}>
          {t.nav.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>)}
        </nav>
      </header>
      <main id="main" tabIndex={-1}>{children}</main>
      <footer><p>{t.foot}</p><p><Link href="/evidence" aria-current={path === "/evidence" ? "page" : undefined}>{t.tested}</Link></p></footer>
    </>
  );
}
