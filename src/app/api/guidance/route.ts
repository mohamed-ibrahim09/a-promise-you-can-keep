import { askBedrock } from "@/ai/bedrock";
import { askGuidance, guidanceSystem } from "@/ai/guidance";
import { resting } from "@/ai/label";
import { aiIsOn } from "@/ai/usage";
import { aboutIn } from "@/core/guidance";
import { readText, reply } from "../request";

/** The page has no answer of its own, so it asks this first: a parent should not type for nothing. */
export const GET = () => reply({ on: aiIsOn() && !resting() });

export async function POST(req: Request) {
  const input = await readText(req);
  if (input instanceof Response) return input;
  const { text, lang, allow, body } = input;
  const system = guidanceSystem({ lang, parent: body.parent === "m" ? "m" : "f", child: body.child === "f" ? "f" : "m" });
  return reply(await askGuidance(text, lang, { allow, ask: () => askBedrock({ message: text, ...aboutIn(body) }, system) }));
}
