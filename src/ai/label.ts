import type { Claim, Lang } from "../core/types";
import { storedExample } from "./examples";
import { basicClaims } from "./keywords";
import { parseClaims } from "./parse";

export const MAX_INPUT = 300;
export type Mode = "example" | "ai" | "basic";
export interface Labelled { mode: Mode; claims: Claim[] }

export interface Deps {
  /** True only when this call fits in today's limits. Must not call the AI itself. */
  allow: () => Promise<boolean>;
  /** Raw model output. */
  ask: (text: string) => Promise<string>;
}

const REST_MS = 5 * 60_000;
let restUntil = 0;
/** True for a while after the AI fails. */
export const resting = (now = Date.now()) => now < restUntil;
/** For tests. */
export const wake = () => { restUntil = 0; };

/**
 * The AI's raw answer. With null, the simple rules answer instead, or the page says that it cannot.
 * It is called only after the limit says yes. If the limit cannot be read,
 * the answer is no: an outage must never turn into an open bill.
 */
export async function askWithinLimit(text: string, deps: Deps, now = Date.now()): Promise<string | null> {
  // After the AI fails, the simple rules answer straight away for a while. Nobody waits for something that is down.
  if (resting(now)) return null;
  let asked = false;
  try {
    if (await deps.allow()) {
      asked = true;
      return await deps.ask(text);
    }
  } catch (e) {
    // A database that is still waking up is not a reason to rest: the next check may work.
    if (asked) restUntil = now + REST_MS;
    // The parent's words are never logged.
    console.error("ai check unavailable:", e instanceof Error ? e.name : "unknown");
  }
  return null;
}

/** `lang` is only for the simple rules. The AI reads the language from the text. */
export async function labelText(text: string, deps: Deps, now = Date.now(), lang: Lang = "en"): Promise<Labelled> {
  const stored = storedExample(text);
  if (stored) return { mode: "example", claims: stored.claims };
  const raw = await askWithinLimit(text, deps, now);
  if (raw === null) return { mode: "basic", claims: basicClaims(text, lang) };
  // Invalid output becomes no claims, which the coverage check shows as "not checked".
  return { mode: "ai", claims: parseClaims(raw, text) ?? [] };
}
