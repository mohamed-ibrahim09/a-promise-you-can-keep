import type { Metadata } from "next";
import { Checker } from "./checker";
export const metadata: Metadata = { title: "Check a promise" };
export default function Page() { return <Checker />; }
