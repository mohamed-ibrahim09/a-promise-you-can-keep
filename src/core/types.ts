/** Labels only. Nothing in this folder knows about AWS or React. */
import type { Lang } from "./langs";
export type { Lang };

export const CLAIM_TYPES = [
  "NOISE", "TOUCH", "END", "WAIT", "PAIN", "RETURN", "CROWD", "LIKING",
  "PLAN", // something scheduled: "The guests come at 7"
  "COMFORT", // "I love you", "I'm with you": never flagged
  "OTHER",
] as const;
export type ClaimType = (typeof CLAIM_TYPES)[number];

export const CONTROLLERS = ["parent", "other", "nobody", "unclear"] as const;
export type Controller = (typeof CONTROLLERS)[number];

export const CERTAINTIES = ["flat", "hedged", "reported"] as const;
export type Certainty = (typeof CERTAINTIES)[number];

export interface Claim {
  /** Exact phrase from the parent's text. */
  text: string;
  type: ClaimType;
  controller: Controller;
  certainty: Certainty;
}

/** Things a parent can truly offer. Each must be confirmed for this event. */
export const SUPPORTS = ["ROOM_FREE", "PARENT_THERE", "TELL_CHANGES", "STEP_OUT"] as const;
export type Support = (typeof SUPPORTS)[number];

export type Gender = "m" | "f";
/** Arabic and Hindi need both genders; the others ignore them. */
export interface People { parent: Gender; child: Gender }
export interface Voice extends People { lang: Lang }

export type Decision =
  | { kind: "keep"; sentence: string }
  | { kind: "comfort"; sentence: string }
  | { kind: "swap"; sentence: string; support: Support }
  | { kind: "attributed"; sentence: string; support: Support }
  | { kind: "needs-support"; options: Support[] }
  | { kind: "not-checked" };
