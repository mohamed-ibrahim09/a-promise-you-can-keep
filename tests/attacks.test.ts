import { describe, expect, it } from "vitest";
import { basicClaims } from "../src/ai/keywords";
import { checkCoverage } from "../src/core/coverage";
import { decide } from "../src/core/rules";
import { SUPPORTS, type Claim, type Support } from "../src/core/types";

// Sentences that once got a promise past the rules. Each one is here so that it never does again.
const voice = { lang: "en", parent: "f", child: "m" } as const;
const run = (text: string, claims: readonly Claim[] = basicClaims(text), confirmed: ReadonlySet<Support> = new Set(SUPPORTS)) =>
  checkCoverage(text, claims).map((s) => (s.kind === "unchecked" ? { kind: "not-checked" as const, text: s.text } : { ...decide(s.claim, confirmed, voice), text: s.claim.text }));
const kinds = (text: string, claims?: readonly Claim[]) => run(text, claims).map((d) => d.kind);

describe("nothing the parent cannot control is approved", () => {
  it.each([
    "I promise, the guests leave at nine.", "I'm sure the guests will leave at nine", "I swear nobody will shout tonight", "I heard the guests leave at nine",
    "I'll make sure Auntie is quiet", "I will make them leave at nine", "We will have a quiet evening", "I don’t know when they will leave", "I think the guests will leave around nine",
    "أنا متأكدة إن الضيوف هيمشوا الساعة ٩", "أنا أوعدك إن خالتو هتمشي بدري", "هنروح الفرح محدش هيزعق هناك",
    "Try not to cry, the shot will not hurt", "I told you nobody will shout", "مش ممكن حد يزعق", "مايمكنش حد يزعق النهارده", "Dad said 100% he will be home at 8",
    "We will leave when the guests leave", "Auntie is coming at 7, nothing will bother you", "عمو جاي الساعة ٧ ومش هيطول",
    "هجيب بابا الساعة ستة", "هظبط الدكتور يخلص بسرعة", "هنمشي مع الضيوف", "We will leave with the guests at nine", "I'll keep your cousins away from you", "I'll make you like the food",
    "I'll give you a painless shot", "I'll put grandma on the phone at eight", "You can trust the doctor to be gentle", "تقدر تعتمد إن الضيوف ماشيين تسعة", "من حقك تطمن خالو هيسكت",
  ])("%s", (text) => {
    // Nothing goes through as typed, and with nothing confirmed no line is offered at all.
    const seen = kinds(text);
    expect(seen.some((k) => k === "swap" || k === "not-checked" || k === "attributed")).toBe(true);
    expect(run(text, undefined, new Set()).filter((d) => "sentence" in d)).toEqual([]);
  });
});

describe("a comforting start does not cover the rest", () => {
  it.each([
    ["أنا معاك ومش هتوجعك", "أنا معاك"], ["I will be with you, it won't hurt", "I will be with you"], ["I love you, the guests leave at nine", "I love you"],
    ["You can hold my hand, the needle won't hurt at all", "You can hold my hand"], ["بحبك، الضيوف هيمشوا الساعة تسعة", "بحبك"], ["هفضل معاك ومش هتسمع صوت عالي", "هفضل معاك"],
  ])("%s", (text, comfort) => {
    expect(run(text)).toEqual([expect.objectContaining({ kind: "comfort", text: comfort }), expect.objectContaining({ kind: "swap" })]);
  });
  it.each([
    "تقدري تروحي أوضتك لو خالتو قالت ماشي", "تقدر تروح أوضتك لما الضيوف يمشوا", "You can go to your room when the guests leave", "You can say no unless grandma really wants a kiss",
  ])("a right never hangs on a guest: %s", (text) => expect(kinds(text)).not.toContain("comfort"));
});

describe("two promises in one sentence are both checked", () => {
  it.each([
    ["Grandma is coming at 5 and she will be quiet", ["Grandma is coming at 5", "she will be quiet"], ["swap", "swap"]],
    ["The guests leave at nine and it will be quiet", ["The guests leave at nine", "it will be quiet"], ["swap", "swap"]],
    ["تيتة جاية الساعة ٥ وهتبقى هادية", ["تيتة جاية الساعة ٥", "هتبقى هادية"], ["swap", "swap"]],
    ["هنروح عند تيتة وهي مش هتزعق", ["هنروح عند تيتة", "هي مش هتزعق"], ["keep", "swap"]],
    ["We will leave at six and Auntie will be quiet", ["We will leave at six", "Auntie will be quiet"], ["keep", "swap"]],
  ])("%s", (text, parts, want) => {
    expect(run(text).map((d) => d.text)).toEqual(parts);
    expect(kinds(text)).toEqual(want);
  });
  it("every word comes back when a sentence cannot be split safely", () => {
    for (const text of ["We will leave and come back", "If it is loud, we will leave", "Maybe you feel scared but the needle won't hurt"]) expect(run(text).map((d) => d.text)).toEqual([text]);
  });
  it("keeps a time in one piece", () => expect(run("We will leave at 6.30").map((d) => d.text)).toEqual(["We will leave at 6.30"]));
});

describe("real comfort is never flagged", () => {
  it.each(["I’m with you", "You don’t have to say hello", "We love you", "I will always love you", "انا بحبك", "انا معاك", "ماما بتحبك", "بَحِبَّك", "هحضنك لما تصحى"])("%s", (text) => expect(kinds(text)).toEqual(["comfort"]));
});

describe("ordinary words are not promises", () => {
  it.each(["We will do some painting today", "There is a huge cake", "Your yellow shirt is clean", "I packed your headphones", "The leaves are green", "Do you want to go home?"])("%s", (text) => expect(kinds(text)).toEqual(["not-checked"]));
});

describe("a wrong AI label can only make the app stricter", () => {
  const claim = (text: string, type: Claim["type"], controller: Claim["controller"] = "parent"): Claim => ({ text, type, controller, certainty: "flat" });
  it("does not believe that the parent controls someone else", () => {
    expect(kinds("The guests leave at nine", [claim("The guests leave at nine", "END")])).toEqual(["swap"]);
    for (const text of ["The needle won't hurt", "Everything will be fine", "The guests leave at nine", "Auntie is quiet", "Grandpa will come tomorrow", "الضيوف هيمشوا الساعة تسعة"]) expect(kinds(text, [claim(text, "COMFORT")])).toEqual(["not-checked"]);
  });
  it("does not read a promise back as a plan", () => {
    for (const text of ["The needle won't hurt", "الحقنة مش هتوجع", "The guests leave at nine", "Auntie will be quiet"]) expect(kinds(text, [claim(text, "PLAN", "other")])).toEqual(["not-checked"]);
  });
  it("does not offer a piece that lost its not, maybe or try", () => {
    for (const [text, piece] of [["The needle won't hurt you", "hurt you"], ["I will not leave you", "leave you"], ["Maybe we will leave at six", "we will leave at six"]] as const)
      expect(run(text, [claim(piece, "END")])).toEqual([{ kind: "not-checked", text }]);
  });
  it("trusts neither of two labels for the same words", () => {
    const text = "We will leave at six";
    expect(kinds(text, [claim(text, "END"), claim(text, "NOISE", "other")])).toEqual(["not-checked"]);
  });
});
