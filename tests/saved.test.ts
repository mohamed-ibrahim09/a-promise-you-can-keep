import { describe, expect, it } from "vitest";
import type { CardLines } from "../src/core/card";
import { fromEditable, parseDraft, supportsNeeded, toEditable } from "../src/core/saved";

const room = "You can go to your room whenever you want.";
const lines: CardLines = { changes: ["The plan is: guests come at 7."], stays: [], ends: [room], choice: ["You don't have to say hello."] };
const needs = { [room]: "ROOM_FREE" } as const;

describe("a saved line and the thing it leans on", () => {
  it("asks only for what the lines need", () => {
    expect(supportsNeeded(lines, needs)).toEqual(["ROOM_FREE"]);
    expect(supportsNeeded({ ...lines, ends: [] }, needs)).toEqual([]);
  });
  it("keeps the support when the parent rewords the line", () => {
    const rows = toEditable(lines, needs).map((r) => (r.line === room ? { ...r, line: "Your room is there for you." } : r));
    const next = fromEditable(rows);
    expect(supportsNeeded(next.lines, next.needs)).toEqual(["ROOM_FREE"]);
  });
  it("drops the support with the line", () => {
    const next = fromEditable(toEditable(lines, needs).filter((r) => r.line !== room));
    expect(next.needs).toEqual({});
    expect(next.lines.ends).toEqual([]);
  });
  it("is not confused by a line named like a built-in", () => {
    expect(supportsNeeded({ ...lines, ends: ["constructor"] }, {})).toEqual([]);
    expect(toEditable({ ...lines, ends: ["constructor"] }, {}).find((r) => r.line === "constructor")?.need).toBeNull();
    const kept = fromEditable([{ section: "ends", line: "__proto__", need: "ROOM_FREE" }]);
    expect(supportsNeeded(kept.lines, kept.needs)).toEqual(["ROOM_FREE"]);
  });
});

describe("a draft waiting for sign-in", () => {
  it("survives the trip", () => expect(parseDraft(JSON.stringify({ lines, needs, shown: true }))).toEqual({ lines, needs, shown: true }));
  it.each([
    null, "", "{", "[]", "null", '{"lines":{}}',
    JSON.stringify({ lines: { changes: [], stays: [], ends: [], choice: [] }, needs: {} }),
    JSON.stringify({ lines: { ...lines, stays: [5] }, needs }),
    JSON.stringify({ lines: { ...lines, stays: ["x".repeat(601)] }, needs }),
    JSON.stringify({ lines, needs: { [room]: "GUESTS_LEAVE" } }),
  ])("is dropped when it is not valid: %s", (raw) => expect(parseDraft(raw)).toBeNull());
});
