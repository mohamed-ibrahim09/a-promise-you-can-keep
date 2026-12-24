export const SECTIONS = ["changes", "stays", "ends", "choice"] as const;
export type Section = (typeof SECTIONS)[number];
export type CardLines = Readonly<Record<Section, readonly string[]>>;

export interface Card {
  readonly version: number;
  readonly lines: CardLines;
  /** Once set, this version never changes. */
  readonly shownAt: string | null;
  /** What a new version tells the child first. */
  readonly opening: Readonly<{ changed: readonly string[]; same: readonly string[]; removed: readonly string[] }> | null;
}

const all = (l: CardLines) => SECTIONS.flatMap((s) => l[s]);
const copy = (l: CardLines): CardLines =>
  Object.freeze(Object.fromEntries(SECTIONS.map((s) => [s, Object.freeze([...l[s]])])) as Record<Section, readonly string[]>);
const make = (c: Card): Card => Object.freeze({ ...c, lines: copy(c.lines) });

export const createCard = (lines: CardLines): Card => make({ version: 1, lines, shownAt: null, opening: null });

export const markShown = (card: Card, at: string): Card => (card.shownAt ? card : make({ ...card, shownAt: at }));

export function revise(card: Card, next: CardLines): Card {
  // The child's rights never disappear because of an edit elsewhere.
  const lines = { ...next, choice: next.choice.length ? next.choice : card.lines.choice };
  if (!card.shownAt) return make({ ...card, lines });

  const before = new Set(all(card.lines));
  const now = all(lines);
  const nowSet = new Set(now);
  return make({
    version: card.version + 1, lines, shownAt: null,
    opening: Object.freeze({
      changed: Object.freeze(now.filter((l) => !before.has(l))),
      same: Object.freeze(now.filter((l) => before.has(l))),
      removed: Object.freeze([...before].filter((l) => !nowSet.has(l))),
    }),
  });
}
