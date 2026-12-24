import { askBedrock } from "@/ai/bedrock";
import { labelText, MAX_INPUT } from "@/ai/label";
import { allowAiCall } from "@/ai/usage";
import { fromThisSite } from "../same-site";

const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  // Only this site's own pages. The real protection is the daily limit in the database.
  if (!fromThisSite(req)) return reply({ error: "forbidden" }, 403);

  const body: unknown = await req.json().catch(() => null);
  const text = (body as { text?: unknown } | null)?.text;
  if (typeof text !== "string" || !text.trim() || text.length > MAX_INPUT) return reply({ error: "invalid_text" }, 400);

  // A visitor can fake this header, so it only shares the day fairly. The total limit cannot be faked.
  const visitor = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim().slice(0, 64) || "unknown";
  return reply(await labelText(text, { allow: () => allowAiCall(visitor), ask: askBedrock }));
}
