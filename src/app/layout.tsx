import type { Metadata, Viewport } from "next";
import { Readex_Pro } from "next/font/google";
import type { ReactNode } from "react";
import { EARLY } from "./early";
import { LangProvider } from "./lang";
import "./globals.css";

// One family for both scripts, drawn to make reading easier in Arabic and Latin. Other scripts use the phone's own font.
const readex = Readex_Pro({ subsets: ["arabic", "latin"], variable: "--font-readex", display: "swap" });

export const metadata: Metadata = { description: "For parents of autistic children: short steps for a hard moment, and a check on a promise before your child hears it." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#dfeaf2" };

/** The guest page sits outside (site), so nothing about the app or a child reaches a guest. */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={readex.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: EARLY }} /></head>
      <body><LangProvider>{children}</LangProvider></body>
    </html>
  );
}
