import blind from "../../../../eval/results/blind-2.json";
import changes from "../../../../eval/results/keywords-changes-new-2.json";
import first from "../../../../eval/results/keywords.json";
import { Evidence } from "./evidence";
export default function Page() { return <Evidence blind={blind} first={first} changes={changes.sentences} />; }
