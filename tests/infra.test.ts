import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

// The first deployment by hand and Sync from Git each have a file of parameters. They must not drift apart.
it("both parameter files agree", () => {
  const byHand = JSON.parse(readFileSync("infra/parameters.json", "utf8")).Parameters as Record<string, string>;
  const synced = readFileSync("infra/stack-deployment.yaml", "utf8");
  for (const [k, v] of Object.entries(byHand)) expect(synced).toMatch(new RegExp(`^  ${k}: "?${v}"?$`, "m"));
});
it("no account number is published", () => {
  for (const f of ["parameters.json", "stack-deployment.yaml", "template.yaml", "git-sync.yaml"]) expect(readFileSync(`infra/${f}`, "utf8")).not.toMatch(/\b\d{12}\b/);
});
