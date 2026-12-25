import { isLang, type Lang } from "./langs";

/** Steps an AI wrote for the parent. They never go on a card or on the child's screen. */
export interface Steps { now: string[]; people: string[]; later: string[] }
/** The most lines of each kind that a parent sees. In a hard moment, less is more. */
export const MOST: Readonly<Record<keyof Steps, number>> = { now: 3, people: 1, later: 1 };
/** Why there are no steps. The page has a sentence of its own for each. */
export type NoSteps = "danger" | "doctor" | "outside" | "unsafe" | "off";
export type Guidance = { kind: "steps"; steps: Steps } | { kind: NoSteps };

/** What the parent says about this child. Both can be empty. */
export interface About { calms: string; upsets: string }
export const ABOUT_MAX = 100;

const isTexts = (v: unknown): v is string[] => Array.isArray(v) && v.every((s) => typeof s === "string");
/** The three lists, or null when one is missing or holds anything but text. */
export function stepsIn(v: unknown): Steps | null {
  const { now, people, later } = (v ?? {}) as Partial<Record<keyof Steps, unknown>>;
  return isTexts(now) && isTexts(people) && isTexts(later) ? { now, people, later } : null;
}
export function aboutIn(v: unknown): About {
  const { calms, upsets } = (v ?? {}) as Partial<Record<keyof About, unknown>>;
  const text = (s: unknown) => (typeof s === "string" ? s.slice(0, ABOUT_MAX) : "");
  return { calms: text(calms), upsets: text(upsets) };
}

/** The last answer and when it came, kept in the tab so that a look at another page does not lose it. */
export interface Asked { text: string; lang: Lang; about: About; steps: Steps; at: number }
/** The app opens on this page, so steps from an earlier moment must not greet a parent as what to do now. */
export const isRecent = (asked: Asked, now = Date.now()) => now - asked.at < 3_600_000;
export function parseAsked(raw: string | null): Asked | null {
  try {
    const kept = JSON.parse(raw ?? "null") as Partial<Record<keyof Asked, unknown>> | null;
    const steps = stepsIn(kept?.steps);
    return typeof kept?.text === "string" && typeof kept.at === "number" && isLang(kept.lang) && steps?.now.length ? { text: kept.text, lang: kept.lang, about: aboutIn(kept.about), steps, at: kept.at } : null;
  } catch {
    return null;
  }
}
