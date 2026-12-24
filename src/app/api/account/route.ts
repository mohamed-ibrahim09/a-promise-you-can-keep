import { createServerAdmin } from "@aws-amplifygen3/auth-js/server";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";
import { fromThisSite } from "../same-site";

const reply = (status: number, error?: string) =>
  new Response(error ? JSON.stringify({ error }) : null, { status, headers: { "Cache-Control": "no-store" } });

/** Deletes the signed-in parent's account. The database deletes their cards with it. */
export async function DELETE(req: Request) {
  if (!fromThisSite(req)) return reply(403, "forbidden");
  const url = process.env.AMPLIFY_BACKEND_URL, key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
  if (!url || !key) return reply(503, "no_backend");
  const token = /^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/.exec(req.headers.get("authorization") ?? "")?.[1];
  if (!token) return reply(401, "signed_out");

  // The backend checks the token's signature. Who to delete never comes from the request itself.
  const who = await createClient(url, key, { webTokenProvider: () => token }).rpc("my_id");
  if (who.error || typeof who.data !== "string" || !who.data) return who.status === 401 || who.status === 403 ? reply(401, "signed_out") : reply(502, "failed");

  const admin = createServerAdmin({ baseUrl: `${url}/auth`, awsCredentialsProvider: fromNodeProviderChain() });
  const { error } = await admin.deleteUser({ userId: who.data });
  if (error) { console.error("account deletion failed:", error.code ?? error.name); return reply(502, "failed"); }
  return reply(204);
}
