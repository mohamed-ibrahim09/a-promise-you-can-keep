/** Four at a time: quick, and gentle on Bedrock's rate limits. */
export async function mapAll<T, R>(items: readonly T[], fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = []; let i = 0;
  await Promise.all(Array.from({ length: 4 }, async () => { while (i < items.length) { const n = i++; out[n] = await fn(items[n]!); } }));
  return out;
}
