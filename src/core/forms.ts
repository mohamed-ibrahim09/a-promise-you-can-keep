import type { People } from "./types";

/**
 * In Arabic and Hindi a text can change with the parent who reads it and the child it is about.
 * Such a text holds both forms: {to a mother|to a father} and [about a girl|about a boy].
 */
const FORMS = /\{([^{}|]+)\|([^{}|]+)\}|\[([^[\]|]+)\|([^[\]|]+)\]/gu;
export const sayTo = (text: string, { parent, child }: People): string =>
  text.replace(FORMS, (_, mother?: string, father?: string, girl?: string, boy?: string) => (parent === "f" ? mother : father) ?? (child === "f" ? girl : boy) ?? "");

/** A table of texts, with only the forms that fit. */
export function inForms<T>(table: T, people: People): T {
  const fit = (v: unknown): unknown =>
    typeof v === "string" ? sayTo(v, people)
    : typeof v === "function" ? (...a: unknown[]) => sayTo(v(...a), people)
    : Array.isArray(v) ? v.map(fit)
    : Object.fromEntries(Object.entries(v as object).map(([k, x]) => [k, fit(x)]));
  return fit(table) as T;
}
