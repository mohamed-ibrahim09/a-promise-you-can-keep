import type { Metadata } from "next";
import { Guest } from "./guest";
// Neutral on purpose: this is what a chat app shows when the link is pasted.
export const metadata: Metadata = { description: "One tap to answer.", robots: { index: false }, referrer: "no-referrer" };
export default function Page() { return <Guest />; }
