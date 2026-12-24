import type { Metadata, Viewport } from "next";
import { Readex_Pro } from "next/font/google";
import type { ReactNode } from "react";
import { LangProvider, Shell } from "./shell";
import "./globals.css";

// One family for both scripts, drawn to make reading easier in Arabic and Latin.
const readex = Readex_Pro({ subsets: ["arabic", "latin"], variable: "--font-readex", display: "swap" });

export const metadata: Metadata = {
  title: "A Promise You Can Keep",
  description: "Before your child hears a promise, check who can really keep it.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#dfeaf2" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={readex.variable} suppressHydrationWarning>
      <body><LangProvider><Shell>{children}</Shell></LangProvider></body>
    </html>
  );
}
