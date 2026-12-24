export const SECTIONS = ["changes", "stays", "ends", "choice"] as const;
export type Section = (typeof SECTIONS)[number];
export type CardLines = Readonly<Record<Section, readonly string[]>>;

export interface Card {
  readonly version: number;
  readonly lines: CardLines;
  /** Once set, this version never changes. */
  readonly shownAt: string | null;
  /** What a new version tells the child first. */
  readonly opening: Opening | null;
}
export type Opening = Readonly<{ changed: readonly string[]; same: readonly string[]; removed: readonly string[] }>;

export const allLines = (l: CardLines) => SECTIONS.flatMap((s) => l[s]);
const copy = (l: CardLines): CardLines =>
  Object.freeze(Object.fromEntries(SECTIONS.map((s) => [s, Object.freeze([...l[s]])])) as Record<Section, readonly string[]>);
const make = (c: Card): Card => Object.freeze({ ...c, lines: copy(c.lines) });

export const createCard = (lines: CardLines): Card => make({ version: 1, lines, shownAt: null, opening: null });

export const markShown = (card: Card, at: string): Card => (card.shownAt ? card : make({ ...card, shownAt: at }));

export function openingOf(before: readonly string[], after: readonly string[]): Opening {
  const had = new Set(before), has = new Set(after);
  return Object.freeze({
    changed: Object.freeze([...has].filter((l) => !had.has(l))),
    same: Object.freeze([...has].filter((l) => had.has(l))),
    removed: Object.freeze([...had].filter((l) => !has.has(l))),
  });
}

export function revise(card: Card, next: CardLines): Card {
  // The child's rights never disappear because of an edit elsewhere.
  const lines = { ...next, choice: next.choice.length ? next.choice : card.lines.choice };
  if (card.shownAt) return make({ version: card.version + 1, lines, shownAt: null, opening: openingOf(allLines(card.lines), allLines(lines)) });
  // Not seen yet: still compare with what the child saw last.
  const seen = card.opening && [...card.opening.same, ...card.opening.removed];
  return make({ ...card, lines, opening: seen && openingOf(seen, allLines(lines)) });
}
