import { describe, expect, it } from "vitest";
import { ANSWERS, guestLine, isToken, REQUEST_TEXT, REQUESTS, supportsForRequest } from "../src/core/guest";
import { SUPPORTS, type Support, type Voice } from "../src/core/types";

const voices: Voice[] = (["en", "ar"] as const).flatMap((lang) => (["m", "f"] as const).flatMap((parent) => (["m", "f"] as const).map((child) => ({ lang, parent, child }))));
const each = (f: (r: (typeof REQUESTS)[number], v: Voice, s: ReadonlySet<Support>) => void) =>
  REQUESTS.forEach((r) => voices.forEach((v) => supportsForRequest(r).forEach((s) => f(r, v, new Set([s])))));

describe("a guest's answer on the child's card", () => {
  it("shows nothing until the parent confirms something the child can count on", () => {
    for (const r of REQUESTS) for (const a of [...ANSWERS, null]) for (const v of voices) {
      expect(guestLine(r, a, new Set(), v)).toBeNull();
      expect(guestLine(r, a, new Set(SUPPORTS.filter((s) => !supportsForRequest(r).includes(s))), v)).toBeNull();
    }
  });
  it("never takes anything away from the child, whatever the guest answers", () => {
    each((r, v, s) => {
      const alone = guestLine(r, null, s, v)!.sentence;
      for (const a of ANSWERS) expect(guestLine(r, a, s, v)!.sentence.endsWith(alone)).toBe(true);
      expect(guestLine(r, "cant", s, v)!.sentence).toBe(alone);
    });
  });
  it("keeps a yes as something they said, and I'll try as trying", () => {
    each((r, v, s) => {
      const yes = guestLine(r, "yes", s, v)!.sentence, tries = guestLine(r, "try", s, v)!.sentence;
      expect(yes).toMatch(v.lang === "en" ? /I asked one of the guests .* They said yes\./ : /طلبت من حد من الضيوف .* قال حاضر\./);
      expect(tries).toMatch(v.lang === "en" ? /They said they will try\./ : /قال هيحاول\./);
      expect(tries).not.toMatch(/said yes|حاضر/);
      for (const line of [yes, tries]) expect(line).not.toMatch(/they will (?!try|leave)|nobody will|محدش ه/i);
    });
  });
  it("tells the guest nothing about the child", () => {
    for (const r of REQUESTS) for (const text of Object.values(REQUEST_TEXT[r])) expect(text).not.toMatch(/autis|child|son|daughter|توحد|طفل|ابن|بنت/i);
  });
  it("only takes links with 256 random bits", () => {
    expect(isToken("a".repeat(43))).toBe(true);
    for (const bad of ["", "a".repeat(42), "a".repeat(44), "a".repeat(42) + "'", null, 5]) expect(isToken(bad)).toBe(false);
  });
});
