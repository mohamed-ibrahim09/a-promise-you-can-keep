import type { Metadata } from "next";
import { MedicineTimes } from "./medicine";
export const metadata: Metadata = { robots: { index: false } };
export default function Page() { return <MedicineTimes />; }
