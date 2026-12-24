import { SECTIONS, type CardLines, type Section } from "./card";
import { SUPPORTS, type Support } from "./types";

/** Which support each line leans on. A line that is not here needs nothing. */
export type Needs = Readonly<Record<string, Support>>;
export interface Draft { lines: CardLines; needs: Needs; shown: boolean }
export interface EditableLine { section: Section; line: string; need: Support | null }

const LINE_MAX = 600;
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** What must be true tonight before these lines are shown. */
export function supportsNeeded(lines: CardLines, needs: Needs): Support[] {
  const used = new Set(SECTIONS.flatMap((s) => lines[s]).map((l) => (Object.hasOwn(needs, l) ? needs[l] : undefined)));
  return SUPPORTS.filter((s) => used.has(s));
}

export const toEditable = (lines: CardLines, needs: Needs): EditableLine[] =>
  SECTIONS.flatMap((section) => lines[section].map((line) => ({ section, line, need: Object.hasOwn(needs, line) ? needs[line]! : null })));

/** An edited line keeps its support, and a removed line takes its support with it. */
export function fromEditable(rows: readonly EditableLine[]): { lines: CardLines; needs: Needs } {
  const lines: Record<Section, string[]> = { changes: [], stays: [], ends: [], choice: [] };
  const needs = new Map<string, Support>();
  for (const r of rows) {
    const line = r.line.trim();
    if (!line) continue;
    if (!lines[r.section].includes(line)) lines[r.section].push(line);
    if (r.need) needs.set(line, r.need);
  }
  return { lines, needs: Object.fromEntries(needs) };
}

export function parseLines(v: unknown): CardLines | null {
  if (!isRecord(v)) return null;
  const ok = SECTIONS.every((s) => {
    const list = v[s];
    return Array.isArray(list) && list.every((l) => typeof l === "string" && l.trim() !== "" && l.length <= LINE_MAX);
  });
  if (!ok) return null;
  const lines = Object.fromEntries(SECTIONS.map((s) => [s, v[s]])) as unknown as CardLines;
  return SECTIONS.some((s) => lines[s].length) ? lines : null;
}

export function parseNeeds(v: unknown): Needs | null {
  if (!isRecord(v)) return null;
  return Object.values(v).every((s) => (SUPPORTS as readonly unknown[]).includes(s)) ? (v as Needs) : null;
}

/** Read back from the browser's own storage, so it is checked like any outside input. */
export function parseDraft(raw: string | null): Draft | null {
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    if (!isRecord(v)) return null;
    const lines = parseLines(v.lines), needs = parseNeeds(v.needs);
    return lines && needs ? { lines, needs, shown: v.shown === true } : null;
  } catch { return null; }
}
