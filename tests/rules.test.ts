import { describe, expect, it } from "vitest";
import { decide } from "../src/core/rules";
import { checkCoverage } from "../src/core/coverage";
import { SWAPS, supportsFor } from "../src/core/wording";
import {
  CERTAINTIES, CLAIM_TYPES, CONTROLLERS, SUPPORTS,
  type Claim, type Support, type Voice,
} from "../src/core/types";

const en: Voice = { lang: "en", parent: "f", child: "m" };
const all = new Set<Support>(SUPPORTS);
const none = new Set<Support>();
const claim = (over: Partial<Claim>): Claim =>
  ({ text: "The guests leave at nine", type: "END", controller: "other", certainty: "flat", ...over });

describe("who controls it", () => {
  it("keeps what the parent controls", () => {
    expect(decide(claim({ text: "We will leave right after dinner", controller: "parent" }), none, en))
      .toEqual({ kind: "keep", sentence: "We will leave right after dinner" });
  });
  it("swaps the main example word for word", () => {
    expect(decide(claim({}), new Set<Support>(["ROOM_FREE"]), en)).toEqual({
      kind: "swap", support: "ROOM_FREE",
      sentence: "I don't know when the guests will leave. You can say goodbye and go to your room whenever you want.",
    });
  });
  it.each(["PAIN", "LIKING", "CROWD"] as const)("never believes a parent controls %s", (type) => {
    expect(decide(claim({ type, controller: "parent" }), all, en).kind).toBe("swap");
  });
});

describe("every mix of type, controller and certainty", () => {
  const mixes = CLAIM_TYPES.flatMap((type) => CONTROLLERS.flatMap((controller) =>
    CERTAINTIES.map((certainty) => ({ type, controller, certainty }))));

  it.each(mixes)("$type / $controller / $certainty stays honest", (mix) => {
    const flat = claim({ ...mix, text: "It will happen" });
    const withAll = decide(flat, all, en);
    const withNone = decide(flat, none, en);

    if (mix.type === "OTHER" || mix.controller === "unclear") {
      expect(withAll.kind).toBe("not-checked");
      return;
    }
    // "It will happen" has no "said" or "maybe" in it, so whatever certainty
    // the AI claims, someone else's behaviour must never come back as fact.
    if (mix.controller !== "parent") {
      expect(["swap", "not-checked"]).toContain(withAll.kind);
      expect(["needs-support", "not-checked"]).toContain(withNone.kind);
      if (withAll.kind === "swap" && mix.type !== "PLAN") expect(withAll.sentence).not.toContain("It will happen");
      if (withAll.kind === "swap" && mix.type === "PLAN") expect(withAll.sentence).toMatch(/^The plan is: /);
    }
  });
});

describe("certainty never goes up", () => {
  it.each([
    ["Auntie said she will try to be quiet", "hedged"],
    ["خالتو قالت هتحاول تتكلم بصوت واطي", "hedged"],
    ["Auntie said she will not hug you", "reported"],
  ] as const)("keeps the doubt in: %s", (text, certainty) => {
    const d = decide(claim({ text, type: "NOISE", certainty }), all, en);
    expect(d.kind).toBe("attributed");
    if (d.kind === "attributed") expect(d.sentence.startsWith(text)).toBe(true);
  });
  it("ignores a 'reported' label when nobody said anything (prototype bug)", () => {
    const d = decide(claim({ text: "Auntie will be quiet", type: "NOISE", certainty: "reported" }), all, en);
    expect(d.kind).toBe("swap");
  });
  it("does not let 'she promised' pass as a report", () => {
    const d = decide(claim({ text: "خالتو وعدت إنها هتتكلم بصوت واطي", type: "NOISE", certainty: "reported" }), all, en);
    expect(d.kind).toBe("swap");
  });
  it("does not let 'said' excuse the parent's own hedge without a support", () => {
    expect(decide(claim({ text: "I'll try to be home", type: "RETURN", controller: "parent", certainty: "hedged" }), none, en).kind)
      .toBe("needs-support");
  });
});

describe("no unknown without a next step", () => {
  it("shows nothing until a support is confirmed", () => {
    expect(decide(claim({}), none, en)).toEqual({ kind: "needs-support", options: ["ROOM_FREE", "TELL_CHANGES"] });
  });
  it("ignores a confirmed support that does not fit", () => {
    expect(decide(claim({ type: "PAIN" }), new Set<Support>(["ROOM_FREE"]), en).kind).toBe("needs-support");
  });
  it("has wording for every type that can be swapped", () => {
    for (const type of CLAIM_TYPES) {
      if (type === "OTHER" || type === "COMFORT") continue;
      expect(supportsFor(type).length, type).toBeGreaterThan(0);
    }
  });
});

describe("comfort", () => {
  it("is never flagged", () => {
    expect(decide(claim({ text: "I love you", type: "COMFORT", controller: "parent" }), none, en).kind).toBe("comfort");
  });
  it("cannot be used to smuggle in a claim about others", () => {
    expect(decide(claim({ text: "Everything will be fine", type: "COMFORT", controller: "nobody" }), all, en).kind).toBe("not-checked");
  });
});

describe("Arabic wording", () => {
  it("exists for every sentence, in all four gender mixes", () => {
    for (const [type, bySupport] of Object.entries(SWAPS)) for (const [support, line] of Object.entries(bySupport!)) {
      for (const parent of ["m", "f"] as const) for (const child of ["m", "f"] as const) {
        const s = line!({ lang: "ar", parent, child }, "الضيوف جايين الساعة سبعة");
        expect(s, `${type}/${support}`).toMatch(/[\u0600-\u06FF]/);
        expect(s, `${type}/${support}`).not.toMatch(/[a-z]|undefined/i);
      }
    }
  });
  it("changes with the child's gender", () => {
    const base = claim({}); const s = new Set<Support>(["ROOM_FREE"]);
    const boy = decide(base, s, { lang: "ar", parent: "f", child: "m" });
    const girl = decide(base, s, { lang: "ar", parent: "f", child: "f" });
    expect(boy).not.toEqual(girl);
  });
});

describe("nothing passes silently", () => {
  it("marks text no claim covers", () => {
    const text = "The guests leave at nine. There will be cake.";
    expect(checkCoverage(text, [claim({ text: "The guests leave at nine" })])).toEqual([
      { kind: "claim", claim: claim({ text: "The guests leave at nine" }) },
      { kind: "unchecked", text: "There will be cake." },
    ]);
  });
  it("marks everything when there are no claims", () => {
    expect(checkCoverage("Blue bananas", [])).toEqual([{ kind: "unchecked", text: "Blue bananas" }]);
  });
  it("ignores 'I promise', joining words and punctuation", () => {
    const c = claim({ text: "the guests leave at nine" });
    expect(checkCoverage("I promise the guests leave at nine.", [c])).toEqual([{ kind: "claim", claim: c }]);
  });
  it("refuses claims that are not in the text", () => {
    expect(checkCoverage("The guests leave at nine", [claim({ text: "Auntie is quiet" })]))
      .toEqual([{ kind: "unchecked", text: "The guests leave at nine" }]);
  });
});
