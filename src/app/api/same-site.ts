/** Only this site's own pages. Older iPhones do not say where a request comes from, but they do send its origin. */
export function fromThisSite(req: Request): boolean {
  const site = req.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try { return !!host && new URL(req.headers.get("origin") ?? "").host === host; } catch { return false; }
}
