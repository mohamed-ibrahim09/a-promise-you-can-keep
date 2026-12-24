import { describe, expect, it } from "vitest";
import { createCard, markShown, revise, type CardLines } from "../src/core/card";

const lines: CardLines = {
  changes: ["The plan is: guests come at 7. If the plan changes, I will tell you."],
  stays: ["Your bedtime is the same."],
  ends: ["I don't know when they will leave. You can go to your room whenever you want."],
  choice: ["You don't have to say hello."],
};

describe("a card the child has seen", () => {
  it("is frozen", () => {
    const shown = markShown(createCard(lines), "2026-12-26T19:00:00Z");
    expect(() => { (shown.lines.choice as string[]).push("x"); }).toThrow();
    expect(() => { (shown as { version: number }).version = 9; }).toThrow();
  });
  it("is replaced by a new version that says what changed and what did not", () => {
    const shown = markShown(createCard(lines), "2026-12-26T19:00:00Z");
    const next = revise(shown, { ...lines, stays: ["I am here all evening."] });
    expect(next.version).toBe(2);
    expect(next.shownAt).toBeNull();
    expect(next.opening).toEqual({ changed: ["I am here all evening."], same: [...lines.changes, ...lines.ends, ...lines.choice], removed: ["Your bedtime is the same."] });
    expect(shown.lines).toEqual(lines);
  });
  it("keeps its first shown time", () => {
    const once = markShown(createCard(lines), "2026-12-26T19:00:00Z");
    expect(markShown(once, "2026-12-26T21:00:00Z").shownAt).toBe("2026-12-26T19:00:00Z");
  });
  it("reports a removed line as changed, so nothing disappears quietly", () => {
    const shown = markShown(createCard(lines), "2026-12-26T19:00:00Z");
    const next = revise(shown, { ...lines, stays: [] });
    expect(next.opening?.removed).toEqual(["Your bedtime is the same."]);
  });
  it("refuses to drop the child's rights", () => {
    const shown = markShown(createCard(lines), "2026-12-26T19:00:00Z");
    expect(revise(shown, { ...lines, choice: [] }).lines.choice).toEqual(lines.choice);
  });
});

describe("a card nobody has seen", () => {
  it("still compares with what the child saw last, after a second edit", () => {
    const shown = markShown(createCard(lines), "2026-12-26T19:00:00Z");
    const first = revise(shown, { ...lines, stays: ["I am here all evening."] });
    const second = revise(first, { ...lines, stays: ["I am in the kitchen."] });
    expect(second.version).toBe(2);
    expect(second.opening).toEqual({ changed: ["I am in the kitchen."], same: [...lines.changes, ...lines.ends, ...lines.choice], removed: ["Your bedtime is the same."] });
  });
  it("can be edited without a new version", () => {
    const draft = createCard(lines);
    const next = revise(draft, { ...lines, stays: ["I am here all evening."] });
    expect(next.version).toBe(1);
    expect(next.opening).toBeNull();
  });
});
