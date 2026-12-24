import blind from "../../../../eval/results/blind-2.json";
import first from "../../../../eval/results/keywords.json";
import { Evidence } from "./evidence";
export default function Page() { return <Evidence blind={blind} first={first} />; }
