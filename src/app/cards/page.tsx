import type { Metadata } from "next";
import { Cards } from "./cards";
export const metadata: Metadata = { title: "My cards", robots: { index: false } };
export default function Page() { return <Cards />; }
