import type { Metadata } from "next";
import { Change } from "./change";
export const metadata: Metadata = { title: "Explain a change" };
export default function Page() { return <Change />; }
