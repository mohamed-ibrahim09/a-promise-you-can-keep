import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { cards, medicine } from "../src/texts";

// The data service answers every refused duplicate with the same general message and never names the constraint.
// So a page can only explain a refusal that the database raises by name, or that the app throws itself.
it("every refusal a page explains is raised by name", () => {
  const code = [...readdirSync("migrations").map((f) => `migrations/${f}`), "src/data/backend.ts"].map((f) => readFileSync(f, "utf8")).join("\n");
  const raised = new Set([...code.matchAll(/(?:raise exception '|new Error\(")(\w+)/g)].map((m) => m[1]));
  const explained = ["ask_limit", ...Object.keys(cards.de.problems), ...Object.keys(medicine.de.problems)].filter((k) => /^(?:card|ask|medicine|dose)_/.test(k));
  expect(explained.length).toBeGreaterThan(12);
  expect(explained.filter((k) => !raised.has(k))).toEqual([]);
});
