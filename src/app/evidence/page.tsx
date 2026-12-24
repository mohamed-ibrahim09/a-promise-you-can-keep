import type { Metadata } from "next";
import keywords from "../../../eval/results/keywords.json";
import { Evidence } from "./evidence";
export const metadata: Metadata = { title: "Test results" };
export default function Page() { return <Evidence basic={keywords} />; }
