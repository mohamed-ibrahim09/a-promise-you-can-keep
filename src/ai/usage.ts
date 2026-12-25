import { createClient } from "@aws-amplifygen3/backend-client-js";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";

const WAKE_MS = 8_000; // the free database sleeps after a few idle minutes
const limit = (name: string, fallback: number) => {
  const n = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isInteger(n) && n >= 0 ? n : fallback;
};

const total = () => limit("AI_DAILY_LIMIT", 200);
/** Whether there is an AI to ask at all. It does not look at what is left of today's limits. */
export const aiIsOn = () => !!process.env.AMPLIFY_BACKEND_URL && !!process.env.BEDROCK_MODEL_ID && total() > 0;

/** Counts this call against today's limits, in one database step. */
export async function allowAiCall(visitor: string): Promise<boolean> {
  const url = process.env.AMPLIFY_BACKEND_URL;
  if (!url || !aiIsOn()) return false; // off: do not even wake the database
  const db = createClient(url, { awsCredentialsProvider: fromNodeProviderChain() });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("usage timeout")), WAKE_MS); });
  try {
    const { data, error } = await Promise.race([db.rpc("claim_ai_call", {
      p_visitor: visitor,
      p_visitor_limit: limit("AI_VISITOR_DAILY_LIMIT", 20),
      p_total_limit: total(),
    }), late]);
    if (error) throw new Error("usage counter failed");
    return data === true;
  } finally {
    clearTimeout(timer);
  }
}
