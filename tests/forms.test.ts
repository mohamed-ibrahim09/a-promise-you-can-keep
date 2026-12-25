import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { EXAMPLES } from "../src/ai/examples";
import { inForms, sayTo } from "../src/core/forms";
import { decide } from "../src/core/rules";
import { SUPPORTS, type Gender, type People } from "../src/core/types";
import { supportQuestion } from "../src/core/wording";

const mother: People = { parent: "f", child: "m" }, father: People = { parent: "m", child: "f" };

describe("a text with two forms", () => {
  it("shows the one that fits", () => {
    const text = "{اكتبي|اكتب} الوعد [لبنتك|لطفلك]";
    expect(sayTo(text, mother)).toBe("اكتبي الوعد لطفلك");
    expect(sayTo(text, father)).toBe("اكتب الوعد لبنتك");
  });
  it("is found anywhere in a table", () => {
    const { a, b, c } = inForms({ a: "{x|y}", b: ["[x|y]"], c: { d: (n: number) => `${n} {x|y}` } }, father);
    expect([a, b[0], c.d(3)]).toEqual(["y", "x", "3 y"]);
  });
});

/** Every Arabic text on the pages, read from the files: Vitest does not know the "@/" paths they import from. */
const pages = readdirSync("src/app", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx")).map((f) => {
  const code = readFileSync(join("src/app", f), "utf8");
  return { f, code, arabic: [...code.matchAll(/"((?:[^"\\\n]|\\.)*)"|`([^`]*)`/gu)].map((m) => (m[1] ?? m[2])!).filter((t) => /[\u0600-\u06FF]/u.test(t)) };
}).filter((p) => p.arabic.length > 0);

describe("the Arabic on the pages", () => {
  const all = pages.flatMap((p) => p.arabic), words = (t: string): string[] => t.match(/[\p{L}\p{M}]+/gu) ?? [];
  it("is read at all, and changes with the parent and the child", () => expect(all.filter((t) => sayTo(t, mother) !== sayTo(t, father)).length).toBeGreaterThan(70));
  it("says to a father nothing that is only said to a mother", () => {
    const onlyToHer = new Set(all.flatMap((t) => { const his = words(sayTo(t, father)); return words(sayTo(t, { ...father, parent: "f" })).filter((w) => !his.includes(w)); }));
    expect(all.flatMap((t) => words(sayTo(t, father))).filter((w) => onlyToHer.has(w))).toEqual([]);
  });
  it("names the child that was chosen", () => {
    expect(all.map((t) => sayTo(t, father)).filter((t) => /طفلك|الطفل/u.test(t))).toEqual([]);
    expect(all.map((t) => sayTo(t, mother)).filter((t) => /بنتك/u.test(t))).toEqual([]);
  });
  it("never shows both forms", () => {
    expect(all.map((t) => sayTo(t, father).replace(/\$\{[^}]*\}/gu, "")).filter((t) => /[{}[\]|]/u.test(t))).toEqual([]);
    // Only useTexts picks one. T[lang] would show the text as it is written.
    expect(pages.filter((p) => p.arabic.some((t) => sayTo(t, mother) !== sayTo(t, father)) && /\bT\[/u.test(p.code)).map((p) => p.f)).toEqual([]);
  });
});

it("asks a father about his girl, and a mother about her boy", () => {
  expect(SUPPORTS.map((s) => supportQuestion(s, "ar", father))).toEqual([
    "أوضة بنتك فاضية طول الوقت، ومسموح تروحها في أي وقت؟", "هتبقى جنب بنتك طول الوقت؟",
    "تقدر تقول لبنتك أول ما تعرف، وأول ما حاجة تتغير؟", "تقدر تاخد بنتك وتطلعوا بره أول ما تطلب؟"]);
  expect(SUPPORTS.map((s) => supportQuestion(s, "ar", mother))).toEqual([
    "أوضة الطفل فاضية طول الوقت، ومسموح يروحها في أي وقت؟", "هتبقي جنب الطفل طول الوقت؟",
    "تقدري تقولي للطفل أول ما تعرفي، وأول ما حاجة تتغير؟", "تقدري تاخدي الطفل وتطلعوا بره أول ما يطلب؟"]);
});

it("offers the same examples for a girl as for a boy", () => {
  const offered = (child: Gender) => EXAMPLES.filter((e) => e.lang === "ar" && (e.child ?? child) === child);
  const kinds = (child: Gender) => offered(child).map((e) => e.claims.map((c) => decide(c, new Set(), { lang: "ar", parent: "f", child }).kind));
  expect(kinds("f")).toEqual(kinds("m"));
  expect(offered("f").at(-1)?.text).toContain("تسلمي على حد");
  expect(offered("m").at(-1)?.text).toContain("تسلم على حد");
});
