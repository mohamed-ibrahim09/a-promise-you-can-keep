import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";
import { SYSTEM } from "./prompt";

const TIMEOUT_MS = 12_000;
let client: BedrockRuntimeClient | undefined;

/** What the parent typed goes in as JSON, so that it reads as data and not as instructions. */
export async function askBedrock(input: string | Readonly<Record<string, string>>, system: string = SYSTEM): Promise<string> {
  const modelId = process.env.BEDROCK_MODEL_ID;
  if (!modelId) throw new Error("BEDROCK_MODEL_ID is not set");
  client ??= new BedrockRuntimeClient({ region: process.env.BEDROCK_REGION ?? process.env.AWS_REGION, maxAttempts: 2 });
  const out = await client.send(new ConverseCommand({
    modelId,
    system: [{ text: system }],
    messages: [{ role: "user", content: [{ text: JSON.stringify(typeof input === "string" ? { message: input } : input) }] }],
    // Always explicit: the default can reserve far more than a few labels or steps need.
    inferenceConfig: { maxTokens: 700 },
  }), { abortSignal: AbortSignal.timeout(TIMEOUT_MS) });
  return out.output?.message?.content?.map((c) => c.text ?? "").join("") ?? "";
}
