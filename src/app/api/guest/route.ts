import { createClient } from "@aws-amplifygen3/backend-client-js";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";
import { isAnswer, isToken } from "@/core/guest";
import { fromThisSite } from "../same-site";

const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Reads one request, or answers it. The link's secret arrives in the body, so it is never in a web address we log. */
export async function POST(req: Request) {
  if (!fromThisSite(req)) return reply({ error: "forbidden" }, 403);
  const body = (await req.json().catch(() => null)) as { token?: unknown; answer?: unknown } | null;
  // A wrong, an old and a badly written link all look the same.
  if (!isToken(body?.token)) return reply({ error: "no_link" }, 404);
  if (body.answer !== undefined && !isAnswer(body.answer)) return reply({ error: "invalid_answer" }, 400);
  const url = process.env.AMPLIFY_BACKEND_URL;
  if (!url) return reply({ error: "no_backend" }, 503);

  const { data, error } = await createClient(url, { awsCredentialsProvider: fromNodeProviderChain() })
    .rpc("guest_ask", { p_token: body.token, p_answer: body.answer ?? null });
  if (error) { console.error("guest link failed:", error.code ?? "unknown"); return reply({ error: "failed" }, 502); }
  const ask = Array.isArray(data) ? data[0] : null;
  return ask ? reply({ request: ask.request, lang: ask.lang, answer: ask.answer }) : reply({ error: "no_link" }, 404);
}
