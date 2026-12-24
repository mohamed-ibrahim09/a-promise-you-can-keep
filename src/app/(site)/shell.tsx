"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { Lang } from "@/core/types";
import { KeepFocus } from "../keep-focus";
import { useSettings } from "../lang";

const T = {
  en: { name: "A Promise You Can Keep", nav: [["/", "Two evenings"], ["/check", "Check a promise"], ["/change", "Explain a change"], ["/medicine", "Medicine times"], ["/cards", "My cards"]], tested: "What we tested, and what we missed",
    other: "عربي", skip: "Skip to content", menu: "Pages",
    foot: "The wording is a draft. No autism specialist has reviewed it yet, so please do not use it with a child. Every name and story here is made up." },
  ar: { name: "وعد تقدري عليه", nav: [["/", "ليلتين"], ["/check", "راجعي وعد"], ["/change", "احكي عن تغيير"], ["/medicine", "مواعيد الدوا"], ["/cards", "كروتي"]], tested: "جربنا إيه، وفاتنا إيه",
    other: "English", skip: "على المحتوى على طول", menu: "الصفحات",
    foot: "الكلام هنا مسودة. لسه مفيش متخصص في التوحد راجعه، فبلاش استخدامه مع طفل. كل الأسماء والحكايات هنا من الخيال." },
} as const;

export function Shell({ children }: { children: ReactNode }) {
  const { lang, setLang } = useSettings();
  const path = usePathname();
  const t = T[lang];
  const next: Lang = lang === "en" ? "ar" : "en";
  const here = path === "/evidence" ? t.tested : t.nav.find(([href]) => href === path && href !== "/")?.[1];
  return (
    <>
      <title>{here ? `${here} | ${t.name}` : t.name}</title>
      <KeepFocus />
      <a className="skip" href="#main">{t.skip}</a>
      <header className="top">
        <Link href="/" className="name">
          <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 15 16 5l11 10v13H5Z" /><path d="M16 28v-8" /></svg>{t.name}
        </Link>
        <button type="button" className="lang" lang={next} onClick={() => setLang(next)}>{t.other}</button>
        <nav aria-label={t.menu}>
          {t.nav.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>)}
        </nav>
      </header>
      <main id="main" tabIndex={-1}>{children}</main>
      <footer><p>{t.foot}</p><p><Link href="/evidence" aria-current={path === "/evidence" ? "page" : undefined}>{t.tested}</Link></p></footer>
    </>
  );
}
