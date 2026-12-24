import { beforeEach, describe, expect, it, vi } from "vitest";
import first from "../eval/changes.json";
import second from "../eval/changes-new.json";
import { basicSituations, canQuoteAsPlan, CHANGE_EXAMPLES, parseSituations, pickSituations } from "../src/ai/change";
import { wake } from "../src/ai/label";
import { CHANGE_LINES, linesFor, newChange, parseChangeWork, SITUATIONS, supportsAsked, type ChangeWork, type Situation } from "../src/core/changes";

beforeEach(wake);
const json = (situations: unknown) => JSON.stringify({ situations });
const input = "Uncle Sami moved the party.";

describe("the AI only picks from the list", () => {
  it("accepts known situations once each", () => expect(parseSituations(json(["VISITORS", "VISITORS"]))).toEqual(["VISITORS"]));
  it("accepts an empty list", () => expect(parseSituations(json([]))).toEqual([]));
  it.each([
    ["not JSON", "Sure! Here are your cards"], ["no list", "{}"], ["null", "null"],
    ["an unknown situation", json(["PARTY"])], ["a sentence", json(["It will be fun"])],
    ["one bad among good", json(["VISITORS", 1])], ["too many", json(SITUATIONS.slice(0, 4))],
  ])("rejects %s", (_, raw) => expect(parseSituations(raw)).toBeNull());
  it("ignores extra text, so AI words can never reach a card", () =>
    expect(parseSituations(JSON.stringify({ situations: ["VISITORS"], line: "They leave at nine" }))).toEqual(["VISITORS"]));
});

describe("limits and outages", () => {
  it("uses the AI when allowed", async () =>
    expect(await pickSituations(input, { allow: async () => true, ask: async () => json(["TIME_MOVED"]) })).toEqual({ mode: "ai", situations: ["TIME_MOVED"] }));
  it("shows no cards when the AI answer is invalid", async () =>
    expect(await pickSituations(input, { allow: async () => true, ask: async () => "oops" })).toEqual({ mode: "ai", situations: [] }));
  it.each([
    ["over the limit", async () => false],
    ["when the limit cannot be read", async () => { throw new Error("db asleep"); }],
  ])("never calls the AI %s", async (_, allow) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const ask = vi.fn(async () => json([]));
    expect((await pickSituations(input, { allow, ask })).mode).toBe("basic");
    expect(ask).not.toHaveBeenCalled();
  });
  it("falls back when Bedrock is down, without logging the message", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await pickSituations(input, { allow: async () => true, ask: async () => { throw new Error(input); } })).mode).toBe("basic");
    expect(JSON.stringify(log.mock.calls)).not.toContain("Sami");
  });
  it.each(CHANGE_EXAMPLES)("answers the stored example alone: $text", async ({ text, situations }) => {
    const allow = vi.fn(async () => true);
    expect(await pickSituations(text, { allow, ask: async () => "" })).toEqual({ mode: "example", situations });
    expect(allow).not.toHaveBeenCalled();
    expect(canQuoteAsPlan(text)).toBe(true);
  });
});

describe("basic check", () => {
  it.each<[string, Situation[]]>([
    ...CHANGE_EXAMPLES.map((e): [string, Situation[]] => [e.text, e.situations]),
    ["The trip is cancelled", ["CANCELLED"]],
    ["The trip is cancelled, so we are going to Grandma's", ["NEW_PLACE", "CANCELLED"]],
    ["المدرّسة الجديدة هتيجي بكرة", ["NEW_PERSON"]],
    ["المدرسة الجديدة هتيجي بكرة", ["NEW_PERSON"]],
    ["المدرسة الجديدة بعيدة", ["NEW_PLACE"]],
    ["هنروح النادي الجديد", ["NEW_PLACE"]],
    ["هنروح النادي زي كل يوم", []],
    ["We are going to school tomorrow", []],
    ["هنروح المدرسة بكرة", []],
    ["الضيوف جايين بكرة", ["VISITORS"]],
    ["بابا هيسافر", ["PERSON_AWAY"]],
    ["التمرين اتأجل", ["TIME_MOVED"]],
    ["We are not going to the club", ["NOT_GOING"]],
    ["Blue bananas", []],
  ])("%s", (text, want) => expect(basicSituations(text)).toEqual(want));
  it("still reads the sentences the rules were written with", () => {
    const missed = [...first.sentences, ...second.sentences].filter((s) => basicSituations(s.text).join() !== s.situations.join());
    expect(missed.map((s) => s.text)).toEqual(["His big sister is starting college in another city"]);
  });
});

describe("the lines", () => {
  it("offers nothing when no situation is known", () => expect(linesFor([])).toEqual([]));
  it("never repeats a line two situations share", () => {
    const said = linesFor([...SITUATIONS]).map((l) => l.say({ lang: "en", parent: "f", child: "m" }));
    expect(new Set(said).size).toBe(said.length);
  });
  it("asks before every line that promises what the parent will do", () => {
    for (const s of SITUATIONS) for (const l of linesFor([s])) {
      const en = l.say({ lang: "en", parent: "f", child: "m" });
      if (/\bI will\b|together|my hand|your room/.test(en)) expect(l.need, en).not.toBeNull();
      if (l.need) expect(supportsAsked([l])).toEqual([l.need]);
    }
  });
  it("never leaves an unknown without a next step", () => {
    for (const s of SITUATIONS) for (const l of CHANGE_LINES[s]) {
      const en = l.say({ lang: "en", parent: "f", child: "m" });
      if (en.includes("I don't know")) expect(en).toMatch(/I will (tell you|stay with you|be next to you)/);
    }
  });
  it("has Arabic for every line, in all four gender mixes", () => {
    for (const l of linesFor([...SITUATIONS])) for (const parent of ["m", "f"] as const) for (const child of ["m", "f"] as const) {
      expect(l.say({ lang: "ar", parent, child })).toMatch(/^[^a-z]*[\u0600-\u06FF][^a-z]*$/i);
    }
  });
});

describe("the parent's own words", () => {
  it.each(["The needle won't hurt", "I promise we are going to the park", "الحقنة مش هتوجع", "هتحب المكان الجديد", "The guests leave at nine", "الضيوف هيمشوا الساعة تسعة", ""])(
    "are not offered as a plan: %s", (text) => expect(canQuoteAsPlan(text)).toBe(false));
});

describe("what the tab keeps of a parent's work", () => {
  const lines = { changes: ["We had a plan."], stays: [], ends: [], choice: ["You can tell me."] };
  const work: ChangeWork = { ...newChange("No club on Friday", "basic", [...SITUATIONS]), answers: { TELL_CHANGES: true, ROOM_FREE: false }, edits: { "We had a plan.": "The club is closed." }, removed: ["You can tell me."], own: [{ section: "stays", line: "Teta will call you at six." }, { section: "choice", line: "You can say no to hugs.", starter: 3 }],
    shown: { version: 2, lines, shownAt: "2026-12-24T18:00:00.000Z", opening: null } };
  const kept = (part: object) => parseChangeWork(JSON.stringify({ ...work, ...part }));
  it("comes back as it was, also with more kinds than the AI may pick", () => {
    expect(kept({})).toEqual(work);
    expect(kept({ shown: null })).toEqual({ ...work, shown: null });
  });
  it.each([
    [{ text: "" }], [{ text: 5 }], [{ mode: "magic" }], [{ kinds: ["PARTY"] }], [{ kinds: "VISITORS" }], [{ answers: { MOON: true } }], [{ answers: { ROOM_FREE: "yes" } }],
    [{ edits: { a: 1 } }], [{ removed: [1] }], [{ own: undefined }], [{ own: [{ section: "later", line: "x" }] }], [{ own: [{ section: "stays", line: " " }] }], [{ own: [{ section: "stays", line: "x", starter: "1" }] }], [{ shown: {} }], [{ shown: { version: 1, lines: { ...lines, ends: "x" } } }], [{ shown: { version: "1", lines } }],
  ])("is dropped whole when a part of it is wrong: %j", (part) => expect(kept(part)).toBeNull());
  it("is nothing when nothing was kept", () => { for (const raw of [null, "", "null", "{", "[]"]) expect(parseChangeWork(raw)).toBeNull(); });
});
