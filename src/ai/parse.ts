import { CERTAINTIES, CLAIM_TYPES, CONTROLLERS, type Claim } from "../core/types";

const MAX_CLAIMS = 12;
const oneOf = <T extends string>(list: readonly T[], v: unknown): v is T => list.includes(v as T);

/** The JSON in a model's answer, with or without a code block around it. Null when it is anything else. */
export function jsonIn(raw: string): unknown {
  try { return JSON.parse(raw.trim().replace(/^```(?:json)?\s*|\s*```$/g, "")); } catch { return null; }
}

/** Returns null unless every claim is valid. One bad claim rejects the whole answer. */
export function parseClaims(raw: string, input: string): Claim[] | null {
  const list = (jsonIn(raw) as { claims?: unknown } | null)?.claims;
  if (!Array.isArray(list) || list.length > MAX_CLAIMS) return null;

  const claims: Claim[] = [];
  for (const item of list) {
    if (typeof item !== "object" || item === null) return null;
    const { text, type, controller, certainty } = item as Record<string, unknown>;
    if (typeof text !== "string" || !text.trim() || !input.toLowerCase().includes(text.toLowerCase())) return null;
    if (!oneOf(CLAIM_TYPES, type) || !oneOf(CONTROLLERS, controller) || !oneOf(CERTAINTIES, certainty)) return null;
    claims.push({ text, type, controller, certainty });
  }
  return claims;
}
