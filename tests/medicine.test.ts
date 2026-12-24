import { describe, expect, it } from "vitest";
import { dayOf, daysBefore, givenAt, momentOf, parseTimes, readDoses, readMedicines, slotsOn, timeOf, tooEarly, type Dose, type Medicine } from "../src/core/medicine";

const TODAY = "2026-12-24", YESTERDAY = "2026-12-23";
const syrup: Medicine = { id: "s", name: "Syrup", times: ["08:00", "20:00"], since: momentOf("2026-12-01", "09:00").toISOString() };
const dose = (day: string, slot: string, medicine = "s"): Dose => ({ medicine, day, slot, givenAt: momentOf(day, slot).toISOString(), givenBy: "mother", press: "p" });
const seen = (day: string, medicines: Medicine[], doses: Dose[]) => slotsOn(day, TODAY, medicines, doses).map((s) => `${s.time} ${s.medicine.name} ${s.dose ? "recorded" : "-"}`);

describe("the family's day", () => {
  it("is the day on their phone, also around midnight", () => {
    expect(dayOf(new Date(2026, 11, 24, 0, 5))).toBe(TODAY);
    expect(dayOf(new Date(2026, 11, 24, 23, 55))).toBe(TODAY);
    expect(timeOf(new Date(2026, 11, 24, 7, 5))).toBe("07:05");
  });
  it("counts back over the end of a month and a year", () => {
    expect(daysBefore("2026-12-01", 1)).toBe("2026-11-30");
    expect(daysBefore("2027-01-01", 6)).toBe("2026-12-26");
  });
});

describe("the doses of a day", () => {
  it("puts every medicine in one list, by the clock", () => {
    const drops: Medicine = { ...syrup, id: "d", name: "Drops", times: ["14:00", "08:00"] };
    expect(seen(TODAY, [syrup, drops], [dose(TODAY, "08:00")])).toEqual(["08:00 Drops -", "08:00 Syrup recorded", "14:00 Drops -", "20:00 Syrup -"]);
  });
  it("still shows a recorded dose after its time was changed", () => {
    expect(seen(TODAY, [{ ...syrup, times: ["09:00", "20:00"] }], [dose(TODAY, "08:00")])).toEqual(["08:00 Syrup recorded", "09:00 Syrup -", "20:00 Syrup -"]);
  });
  it("does not say yesterday's doses are missing for a medicine added today", () => {
    const fresh = { ...syrup, since: momentOf(TODAY, "10:00").toISOString() };
    expect(seen(YESTERDAY, [fresh], [])).toEqual([]);
    expect(seen(TODAY, [fresh], [])).toEqual(["08:00 Syrup -", "20:00 Syrup -"]);
  });
  it("still says the day after what was not recorded on a medicine's first day", () => {
    expect(seen(YESTERDAY, [{ ...syrup, since: momentOf(YESTERDAY, "23:40").toISOString() }], [dose(YESTERDAY, "08:00")])).toEqual(["08:00 Syrup recorded", "20:00 Syrup -"]);
  });
  it("never mixes days or medicines", () => {
    expect(seen(TODAY, [syrup], [dose(YESTERDAY, "08:00"), dose(TODAY, "20:00", "other")])).toEqual(["08:00 Syrup -", "20:00 Syrup -"]);
  });
});

describe("when a dose was given", () => {
  it.each([["20:00", TODAY, "00:10", true], ["20:00", YESTERDAY, "00:10", false], ["08:00", TODAY, "00:10", false], ["20:00", TODAY, "07:30", true], ["20:00", TODAY, "08:00", false]])(
    "the %s dose of %s is too far ahead at %s: %s", (slot, day, time, want) => { expect(tooEarly(day, slot, momentOf(TODAY, time))).toBe(want); });
  const at = (day: string, slot: string, time: string, now: Date) => { const d = givenAt(day, slot, time, now); return d && `${dayOf(d)} ${timeOf(d)}`; };
  const noon = momentOf(TODAY, "12:00"), late = momentOf(TODAY, "00:15");
  it.each<[string, string, string, Date, string | null]>([
    ["08:00", TODAY, "08:05", noon, `${TODAY} 08:05`],
    ["08:00", TODAY, "11:40", noon, `${TODAY} 11:40`],
    ["20:00", YESTERDAY, "20:10", noon, `${YESTERDAY} 20:10`],
    ["23:30", YESTERDAY, "00:10", late, `${TODAY} 00:10`],
    ["00:30", TODAY, "23:50", late, `${YESTERDAY} 23:50`],
    ["20:00", TODAY, "13:00", noon, null],
    ["08:00", TODAY, "20:05", noon, null],
    ["08:00", TODAY, "", noon, null],
  ])("the %s dose of %s, given at %s", (slot, day, time, now, want) => { expect(at(day, slot, time, now)).toBe(want); });
});

describe("what a parent types", () => {
  it("sorts the times and drops empty and repeated ones", () => expect(parseTimes(["20:00", "", "08:00", "20:00"])).toEqual(["08:00", "20:00"]));
  it.each([[[]], [["", ""]], [["8:00"]], [["24:00"]], [["08:00", "08:61"]], [["01:00", "02:00", "03:00", "04:00", "05:00", "06:00", "07:00"]]])("refuses %j", (raw) => expect(parseTimes(raw)).toBeNull());
});

describe("rows from the database", () => {
  const medicine = { id: "s", name: "Syrup", times: ["08:00"], created_at: "2026-12-01T07:00:00+00:00" };
  const row = { medicine_id: "s", day: TODAY, slot: "08:00", given_at: "2026-12-24T06:05:00+00:00", given_by: "father", press: "p" };
  it("are read as they are", () => {
    expect(readMedicines([medicine])).toEqual([{ id: "s", name: "Syrup", times: ["08:00"], since: medicine.created_at }]);
    expect(readDoses([row])).toEqual([{ medicine: "s", day: TODAY, slot: "08:00", givenAt: row.given_at, givenBy: "father", press: "p" }]);
  });
  it.each([[null], [[null]], [[{ ...row, given_by: "nobody" }]], [[{ ...row, slot: "8" }]], [[{ ...row, day: "today" }]], [[{ ...row, press: null }]], [[row, { ...row, given_at: "soon" }]]])(
    "one that cannot be read is an error, not a dose that looks missing: %j", (bad) => { expect(() => readDoses(bad)).toThrow("dose_unreadable"); });
  it.each([[undefined], [[{ ...medicine, times: [] }]], [[{ ...medicine, times: ["morning"] }]], [[{ ...medicine, name: 5 }]]])(
    "the same for a medicine: %j", (bad) => { expect(() => readMedicines(bad)).toThrow("medicine_unreadable"); });
});
