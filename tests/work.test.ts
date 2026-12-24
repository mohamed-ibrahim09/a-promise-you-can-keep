import { describe, expect, it } from "vitest";
import { basicClaims } from "../src/ai/keywords";
import { fromEditable } from "../src/core/saved";
import type { Support } from "../src/core/types";
import { itemsOf, langOf, linesOf, newWork, soundsLikeSomeoneElses, type Work } from "../src/core/work";

const people = { parent: "f", child: "m" } as const;
const start = (text: string, part: Partial<Work> = {}): Work => ({ ...newWork(text, basicClaims(text)), ...part });
const lines = (w: Work, p: { parent: "m" | "f"; child: "m" | "f" } = people) => linesOf(w, itemsOf(w, p), p);
const use = (need: Support | null, words: string | null = null) => ({ words, need });

describe("the parent's work so far", () => {
  const two = "The injection won't hurt. It will be quiet.";
  it("a second yes keeps the lines already added", () => {
    const one = start(two, { answers: { PARENT_THERE: true }, picks: { 0: use("PARENT_THERE") } });
    expect(lines(one)).toHaveLength(1);
    expect(lines({ ...one, answers: { ...one.answers, ROOM_FREE: true } })).toEqual(lines(one));
  });
  it("a no takes out only the lines that needed it", () => {
    const both = start(two, { answers: { PARENT_THERE: true, ROOM_FREE: true }, picks: { 0: use("PARENT_THERE"), 1: use("ROOM_FREE") } });
    expect(lines(both).map((l) => l.need)).toEqual(["PARENT_THERE", "ROOM_FREE"]);
    expect(lines({ ...both, answers: { PARENT_THERE: true, ROOM_FREE: false } }).map((l) => l.need)).toEqual(["PARENT_THERE"]);
  });
  it("what the parent typed over a line is what the child sees", () => {
    const w = start(two, { answers: { PARENT_THERE: true }, picks: { 0: use("PARENT_THERE", "It may sting. I am next to you.") } });
    expect(lines(w)).toEqual([{ section: "changes", line: "It may sting. I am next to you.", need: "PARENT_THERE" }]);
  });
  it("words written for a room that is not free never come back under another yes", () => {
    const text = "The guests leave at nine", room = use("ROOM_FREE", "You can go to your room any time.");
    const w = start(text, { answers: { ROOM_FREE: false, TELL_CHANGES: true }, picks: { 0: room } });
    expect(lines(w)).toEqual([]);
    expect(itemsOf(w, people)[0]).toMatchObject({ dropped: true, chosen: false });
  });
  it("a line in use keeps its support when something else becomes true", () => {
    const w = start("It will be quiet", { answers: { STEP_OUT: true, ROOM_FREE: true }, picks: { 0: use("STEP_OUT") } });
    expect(lines(w)[0]).toMatchObject({ need: "STEP_OUT", line: expect.stringContaining("outside") });
  });
  it("lines already on the card stay when something else is checked", () => {
    const kept = [{ section: "stays", line: "I am here.", need: null }] as const;
    expect(lines(start("Blue bananas", { kept: [...kept] }))).toEqual(kept);
  });
  it("a starter follows boy or girl", () => {
    const w = start("الضيوف هيمشوا", { own: [{ section: "choice", line: "مش لازم تسلم على حد.", starter: 2 }] });
    expect(lines(w, { parent: "f", child: "f" })[0]!.line).toContain("تسلمي");
  });
  it("an Arabic line follows who speaks and who listens, and stays Arabic in an English page", () => {
    const w = start("الضيوف هيمشوا الساعة تسعة", { answers: { ROOM_FREE: true }, picks: { 0: use("ROOM_FREE") } });
    expect(lines(w)[0]!.line).toMatch(/^مش عارفة .*تقول مع السلامة/);
    expect(lines(w, { parent: "m", child: "f" })[0]!.line).toMatch(/^مش عارف .*تقولي مع السلامة/);
    expect(langOf(lines(w)[0]!.line)).toBe("ar");
  });
  it("text we could not check reaches the card only when the parent says they decide it", () => {
    const text = "Blue bananas";
    expect(lines(start(text, { picks: { 0: use(null) } }))).toEqual([]);
    expect(lines(start(text, { picks: { 0: use(null) }, who: { 0: "other" } }))).toEqual([]);
    expect(lines(start(text, { picks: { 0: use(null) }, who: { 0: "me" } }))).toEqual([{ section: "changes", line: text, need: null }]);
  });
});

describe("where a line goes", () => {
  const section = (text: string) => lines(start(text, { answers: { ROOM_FREE: true, TELL_CHANGES: true, PARENT_THERE: true }, picks: { 0: use(null) } }))[0]!.section;
  it.each([
    ["You don't have to say hello", "choice"], ["مش لازم تسلم على حد", "choice"], ["I love you", "stays"], ["I'm with you", "stays"],
    ["The guests leave at nine", "ends"], ["We will leave right after dinner", "ends"], ["I'll bring your headphones", "changes"],
    ["The needle won't hurt", "changes"], ["Maybe we will go home early", "changes"],
  ])("%s: %s", (text, want) => expect(section(text)).toBe(want));
});

it("notices when a line of the parent's own is about someone else", () => {
  for (const l of ["Auntie will be quiet", "It won't hurt", "الضيوف هيمشوا بدري"]) expect(soundsLikeSomeoneElses(l)).toBe(true);
  for (const l of ["Dinner is at the same time as every day.", "Your bed and your toys stay where they are.", "I love you", "You can say no to hugs."]) expect(soundsLikeSomeoneElses(l)).toBe(false);
});
it("the same line twice is one line", () => {
  const own = [{ section: "stays", line: "I am here." }, { section: "stays", line: "I am here." }] as const;
  expect(fromEditable(lines(start("Blue bananas", { own: [...own] }))).lines.stays).toEqual(["I am here."]);
});
