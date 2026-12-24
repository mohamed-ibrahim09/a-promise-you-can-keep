import type { Metadata } from "next";
import { Cards } from "./cards";
export const metadata: Metadata = { robots: { index: false } };
export default function Page() { return <Cards />; }
