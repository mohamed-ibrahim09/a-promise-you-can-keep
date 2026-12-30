import { describe, expect, it } from "vitest";
import { basicClaims } from "../src/ai/keywords";
import { SUPPORTS } from "../src/core/types";
import { itemsOf, linesOf, newWork, TOPICS, type Topic, type Who, type Work } from "../src/core/work";

// When neither the AI nor the word rules can tell, two taps from the parent do the same job.
const VAGUE = { en: "Zebra umbrellas everywhere at nine", ar: "شمسية زرافة الساعة تسعة" } as const;
const SAFE = TOPICS.filter((t) => t !== "OTHER");
const people = (["m", "f"] as const).flatMap((parent) => (["m", "f"] as const).map((child) => ({ parent, child })));
const start = (text: string, who: Who, topic: Topic | null, part: Partial<Work> = {}): Work => ({ ...newWork(text, basicClaims(text)), who: { 0: who }, about: topic ? { 0: topic } : {}, ...part });
const allYes = Object.fromEntries(SUPPORTS.map((s) => [s, true]));

describe("two taps instead of a dead end", () => {
  it("the examples really are ones we cannot check", () => {
    for (const text of Object.values(VAGUE)) expect(itemsOf(newWork(text, basicClaims(text)), people[0]!).map((i) => [i.asked, i.decision.kind])).toEqual([[true, "not-checked"]]);
  });
  it("one tap is not enough to offer anything", () => {
    for (const text of Object.values(VAGUE)) for (const who of ["other", "nobody"] as const) expect(itemsOf(start(text, who, null, { answers: allYes }), people[0]!)[0]!.offered).toBeNull();
  });
  it("every topic asks what is true before it offers a line", () => {
    for (const text of Object.values(VAGUE)) for (const topic of SAFE) expect([topic, itemsOf(start(text, "other", topic), people[0]!)[0]!.decision.kind]).toEqual([topic, "needs-support"]);
  });
  it("then offers our own line, never the unchecked words", () => {
    for (const [lang, text] of Object.entries(VAGUE)) for (const topic of SAFE) for (const who of ["other", "nobody"] as const) for (const p of people) {
      const w = start(text, who, topic, { answers: allYes }), [item] = itemsOf(w, p);
      expect([lang, topic, item!.decision.kind]).toEqual([lang, topic, "swap"]);
      for (const word of ["Zebra", "umbrellas", "شمسية", "زرافة"]) expect(item!.offered).not.toContain(word);
    }
  });
  it("something else still offers nothing, and neither does a topic we do not know", () => {
    for (const topic of ["OTHER", "PLAN", "COMFORT", "nonsense"] as Topic[]) expect(itemsOf(start(VAGUE.en, "other", topic, { answers: allYes }), people[0]!)[0]!.offered).toBeNull();
  });
  it("the taps cannot overrule a promise the rules already caught", () => {
    const text = "The guests leave at nine", before = itemsOf(newWork(text, basicClaims(text)), people[0]!)[0]!;
    expect(itemsOf(start(text, "me", "PAIN"), people[0]!)[0]!.decision).toEqual(before.decision);
  });
  it("a line goes when what it needed is no longer true", () => {
    const w = start(VAGUE.en, "other", "NOISE", { answers: { ROOM_FREE: true }, picks: { 0: { words: null, need: "ROOM_FREE" } } }), p = people[0]!;
    expect(linesOf(w, itemsOf(w, p), p)).toHaveLength(1);
    const no = { ...w, answers: { ROOM_FREE: false } };
    expect(linesOf(no, itemsOf(no, p), p)).toEqual([]);
  });
  it("work kept from before this existed still opens", () => {
    const { about: _, ...old } = start(VAGUE.en, "other", null);
    expect(itemsOf(old, people[0]!)[0]!.offered).toBeNull();
  });
});
