import { askBedrock } from "@/ai/bedrock";
import { labelText } from "@/ai/label";
import { readText, reply } from "../request";

export async function POST(req: Request) {
  const input = await readText(req);
  if (input instanceof Response) return input;
  return reply(await labelText(input.text, { allow: input.allow, ask: (text) => askBedrock(text) }, Date.now(), input.lang));
}
