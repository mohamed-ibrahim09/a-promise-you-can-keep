/** Medicine times are a record of what was given. Nothing here says how much to give, or whether to give it. */
export const GIVERS = ["mother", "father", "other"] as const;
export type Giver = (typeof GIVERS)[number];
export interface Medicine { id: string; name: string; /** Clock times in order: ["08:00", "20:00"] */ times: readonly string[]; since: string }
export interface Dose { medicine: string; day: string; slot: string; givenAt: string; givenBy: Giver; /** The press of the button that made it, so a phone knows its own record. */ press: string }
/** One dose of one day. `dose` is null when nobody has recorded it, which is not the same as not given. */
export interface Slot { medicine: Medicine; day: string; time: string; dose: Dose | null }

export const NAME_MAX = 60, TIMES_MAX = 6;
/** A page left open longer than this may have missed what another phone recorded. */
export const FRESH_MS = 120_000;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/, DAY = /^\d{4}-\d{2}-\d{2}$/, HOUR = 3_600_000;
const two = (n: number) => String(n).padStart(2, "0");

/** The calendar day where the family is: 2026-12-24 */
export const dayOf = (d: Date): string => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
export const timeOf = (d: Date): string => `${two(d.getHours())}:${two(d.getMinutes())}`;
/** That time on that day, on this phone's clock. */
export function momentOf(day: string, time: string, daysLater = 0): Date {
  const [y, m, d] = day.split("-").map(Number), [h, min] = time.split(":").map(Number);
  return new Date(y!, m! - 1, d! + daysLater, h, min);
}
export const daysBefore = (day: string, n: number): string => dayOf(momentOf(day, "12:00", -n));

/** The times a parent typed, in order and each once. Null when there are none, too many, or one is not a time. */
export function parseTimes(raw: readonly string[]): string[] | null {
  const times = [...new Set(raw.map((t) => t.trim()).filter(Boolean))].sort();
  return times.length >= 1 && times.length <= TIMES_MAX && times.every((t) => TIME.test(t)) ? times : null;
}

/** Every dose of a day, by the clock. A recorded one is always here, even if its time was changed afterwards. */
export function slotsOn(day: string, today: string, medicines: readonly Medicine[], doses: readonly Dose[]): Slot[] {
  return medicines.flatMap((medicine) => {
    const given = new Map(doses.filter((d) => d.medicine === medicine.id && d.day === day).map((d) => [d.slot, d]));
    return [...new Set([...medicine.times, ...given.keys()])].map((time): Slot => ({ medicine, day, time, dose: given.get(time) ?? null }))
      // A day before the medicine was added has nothing missing from it. The day itself stays as it was shown then.
      .filter((s) => s.dose || day === today || day >= dayOf(new Date(medicine.since)));
  }).sort((a, b) => a.time.localeCompare(b.time) || a.medicine.name.localeCompare(b.medicine.name));
}

/** Too far ahead to be the dose a parent is giving. Just after midnight, "the evening dose" is yesterday's and not tonight's. */
export const tooEarly = (day: string, time: string, now: Date): boolean => momentOf(day, time).getTime() - now.getTime() > 12 * HOUR;

/** The moment a parent means by a time on the clock, for one dose. Null when it has not come yet. */
export function givenAt(day: string, slot: string, time: string, now: Date): Date | null {
  if (!TIME.test(time)) return null;
  const due = momentOf(day, slot).getTime(), same = momentOf(day, time), after = momentOf(day, time, 1), before = momentOf(day, time, -1);
  // The 23:30 dose given at ten past midnight, and the 00:30 dose given at ten to.
  if (due - same.getTime() > 12 * HOUR && after <= now) return after;
  if (same <= now) return same;
  return due - before.getTime() <= 3 * HOUR ? before : null;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
/** Rows from the database. One that cannot be read stops everything: a dose left out would look like a dose not recorded. */
export function readMedicines(rows: unknown): Medicine[] {
  if (!Array.isArray(rows)) throw new Error("medicine_unreadable");
  return rows.map((r: unknown): Medicine => {
    if (!isRecord(r) || typeof r.id !== "string" || typeof r.name !== "string" || typeof r.created_at !== "string" || !Array.isArray(r.times)) throw new Error("medicine_unreadable");
    const times = parseTimes(r.times.map(String));
    if (!times || !Number.isFinite(Date.parse(r.created_at))) throw new Error("medicine_unreadable");
    return { id: r.id, name: r.name, times, since: r.created_at };
  });
}
export function readDoses(rows: unknown): Dose[] {
  if (!Array.isArray(rows)) throw new Error("dose_unreadable");
  return rows.map((r: unknown): Dose => {
    if (!isRecord(r) || typeof r.medicine_id !== "string" || typeof r.day !== "string" || !DAY.test(r.day) || typeof r.slot !== "string" || !TIME.test(r.slot)
      || typeof r.given_at !== "string" || !Number.isFinite(Date.parse(r.given_at)) || !(GIVERS as readonly unknown[]).includes(r.given_by) || typeof r.press !== "string") throw new Error("dose_unreadable");
    return { medicine: r.medicine_id, day: r.day, slot: r.slot, givenAt: r.given_at, givenBy: r.given_by as Giver, press: r.press };
  });
}
