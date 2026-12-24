// The pages are built once for every environment, so the browser asks here where its backend is.
// Both values are public by design: row level security protects the data, not the key.
export const dynamic = "force-dynamic";

export function GET() {
  const url = process.env.AMPLIFY_BACKEND_URL, key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
  return url && key
    ? Response.json({ url, key }, { headers: { "Cache-Control": "private, max-age=300" } })
    : Response.json({ error: "no_backend" }, { status: 503, headers: { "Cache-Control": "no-store" } });
}
