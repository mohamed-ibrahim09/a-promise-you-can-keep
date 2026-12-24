import type { Claim } from "../core/types";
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

/**
 * The AI is called only after the limit says yes. If the limit cannot be read,
 * the answer is no: an outage must never turn into an open bill.
 */
export async function labelText(text: string, deps: Deps): Promise<Labelled> {
  const stored = storedExample(text);
  if (stored) return { mode: "example", claims: stored.claims };
  try {
    if (await deps.allow()) {
      // Invalid output becomes no claims, which the coverage check shows as "not checked".
      return { mode: "ai", claims: parseClaims(await deps.ask(text), text) ?? [] };
    }
  } catch (e) {
    // The parent's words are never logged.
    console.error("ai check unavailable:", e instanceof Error ? e.name : "unknown");
  }
  return { mode: "basic", claims: basicClaims(text) };
}
