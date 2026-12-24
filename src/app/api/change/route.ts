import { askBedrock } from "@/ai/bedrock";
import { CHANGE_SYSTEM, pickSituations } from "@/ai/change";
import { readText, reply } from "../request";

export async function POST(req: Request) {
  const input = await readText(req);
  if (input instanceof Response) return input;
  return reply(await pickSituations(input.text, { allow: input.allow, ask: (text) => askBedrock(text, CHANGE_SYSTEM) }, Date.now(), input.lang));
}
