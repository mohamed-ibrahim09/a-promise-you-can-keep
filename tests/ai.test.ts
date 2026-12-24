import { beforeEach, describe, expect, it, vi } from "vitest";
import { EXAMPLES } from "../src/ai/examples";
import { basicClaims } from "../src/ai/keywords";
import { labelText, wake } from "../src/ai/label";
import { parseClaims } from "../src/ai/parse";
import { checkCoverage } from "../src/core/coverage";
import { decide } from "../src/core/rules";
import { SUPPORTS, type Support } from "../src/core/types";

beforeEach(wake);

const good = { text: "Auntie will be quiet", type: "NOISE", controller: "other", certainty: "flat" };
const input = "Auntie will be quiet.";
const json = (claims: unknown) => JSON.stringify({ claims });

describe("AI output is checked, not trusted", () => {
  it("accepts valid labels", () => expect(parseClaims(json([good]), input)).toEqual([good]));
  it.each([
    ["not JSON", "Sure! Here you go"],
    ["no list", "{}"],
    ["null", "null"],
    ["unknown type", json([{ ...good, type: "WEATHER" }])],
    ["unknown controller", json([{ ...good, controller: "auntie" }])],
    ["missing certainty", json([{ ...good, certainty: undefined }])],
    ["words the parent never typed", json([{ ...good, text: "Auntie will bring cake" }])],
    ["one bad claim among good ones", json([good, { ...good, type: 1 }])],
    ["too many claims", json(Array(13).fill(good))],
  ])("rejects %s", (_, raw) => expect(parseClaims(raw, input)).toBeNull());
  it("drops extra fields, so AI text can never reach a screen", () =>
    expect(parseClaims(json([{ ...good, suggestion: "Say she is lovely" }]), input)).toEqual([good]));
});

describe("limits and outages", () => {
  const ask = () => vi.fn(async () => json([good]));
  it("uses the AI when allowed", async () => {
    expect(await labelText(input, { allow: async () => true, ask: ask() })).toEqual({ mode: "ai", claims: [good] });
  });
  it("never calls the AI over the limit", async () => {
    const a = ask();
    expect((await labelText(input, { allow: async () => false, ask: a })).mode).toBe("basic");
    expect(a).not.toHaveBeenCalled();
  });
  it("never calls the AI when the limit cannot be read", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const a = ask();
    const r = await labelText(input, { allow: async () => { throw new Error("db asleep"); }, ask: a });
    expect(r.mode).toBe("basic");
    expect(a).not.toHaveBeenCalled();
  });
  it("falls back to the basic check when Bedrock is down, without logging the message", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const r = await labelText(input, { allow: async () => true, ask: async () => { throw new Error(input); } });
    expect(r.mode).toBe("basic");
    expect(JSON.stringify(log.mock.calls)).not.toContain("Auntie");
  });
  it("turns invalid AI output into 'not checked'", async () => {
    const r = await labelText(input, { allow: async () => true, ask: async () => "oops" });
    expect(checkCoverage(input, r.claims)).toEqual([{ kind: "unchecked", text: input }]);
  });
  it.each(EXAMPLES)("answers the stored example without AI or database: $text", async ({ text, claims, lang }) => {
    const allow = vi.fn(async () => true);
    expect(await labelText(text, { allow, ask: ask() })).toEqual({ mode: "example", claims });
    expect(allow).not.toHaveBeenCalled();
    expect(checkCoverage(text, claims, lang).every((s) => s.kind === "claim")).toBe(true);
  });
});

describe("basic check", () => {
  const all = new Set<Support>(SUPPORTS);
  const kind = (t: string) => basicClaims(t).map((c) => decide(c, all, { lang: "en", parent: "f", child: "m" }).kind);
  it.each([
    ["I promise the guests leave at nine.", ["swap"]],
    ["الضيوف هيمشوا الساعة تسعة", ["swap"]],
    ["We will leave right after dinner", ["keep"]],
    ["I love you", ["comfort"]],
    ["You can be sure it will be quiet", ["swap"]],
    ["We will leave at six and Auntie will be quiet", ["keep", "swap"]],
    ["Blue bananas", ["not-checked"]],
  ])("%s", (t, k) => expect(kind(t)).toEqual(k));
});

describe("when the AI is down", () => {
  const text = "Auntie will be quiet tonight";
  it("rests for five minutes instead of making every parent wait, then tries again", async () => {
    const ask = vi.fn().mockRejectedValue(new Error("throttled")), allow = vi.fn().mockResolvedValue(true);
    for (const at of [0, 1000, 299_000]) expect((await labelText(text, { allow, ask }, at)).mode).toBe("basic");
    expect([ask, allow].map((f) => f.mock.calls.length)).toEqual([1, 1]);
    await labelText(text, { allow, ask }, 301_000);
    expect(ask).toHaveBeenCalledTimes(2);
  });
  it("does not rest because the database was slow to wake", async () => {
    const ask = vi.fn().mockResolvedValue(JSON.stringify({ claims: [] }));
    const allow = vi.fn().mockRejectedValueOnce(new Error("usage timeout")).mockResolvedValue(true);
    expect((await labelText(text, { allow, ask }, 0)).mode).toBe("basic");
    expect((await labelText(text, { allow, ask }, 1)).mode).toBe("ai");
  });
});
