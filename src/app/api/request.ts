import { MAX_INPUT } from "@/ai/label";
import { allowAiCall } from "@/ai/usage";
import { isLang, langOf, type Lang } from "@/core/langs";
import { fromThisSite } from "./same-site";

export const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** The parent's text and this visitor's limit, or the refusal to send back. */
export async function readText(req: Request): Promise<{ text: string; lang: Lang; allow: () => Promise<boolean> } | Response> {
  // Only this site's own pages. The real protection is the daily limit in the database.
  if (!fromThisSite(req)) return reply({ error: "forbidden" }, 403);

  const body: unknown = await req.json().catch(() => null);
  const { text, lang } = (body ?? {}) as { text?: unknown; lang?: unknown };
  if (typeof text !== "string" || !text.trim() || text.length > MAX_INPUT) return reply({ error: "invalid_text" }, 400);

  // A visitor can fake this header, so it only shares the day fairly. The total limit cannot be faked.
  const visitor = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim().slice(0, 64) || "unknown";
  return { text, lang: isLang(lang) ? lang : langOf(text), allow: () => allowAiCall(visitor) };
}
