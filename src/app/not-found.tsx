"use client";
import Link from "next/link";
import type { Lang } from "@/core/types";
import { missing } from "@/texts";
import type { Same } from "@/texts/shape";
import { useLang } from "./lang";

const OURS = {
  en: { tab: "Page not found", title: "This page does not exist.", home: "Go to the first page" },
  ar: { tab: "الصفحة مش موجودة", title: "الصفحة دي مش موجودة.", home: "على أول صفحة" },
} as const;
export type MissingTexts = Same<(typeof OURS)["en"]>;
const T: Readonly<Record<Lang, MissingTexts>> = { ...OURS, ...missing };

export default function NotFound() {
  const t = T[useLang()];
  return <main className="guest"><title>{t.tab}</title><h1>{t.title}</h1><p><Link className="main" href="/">{t.home}</Link></p></main>;
}
