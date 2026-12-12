import { answerQuestion, type AskAnswer } from "./ask";

/** מטמון שרת קצר לתשובות "שאל": אותה שאלה בתוך 10 דקות לא פונה שוב ל-Sefaria. */
const TTL = 10 * 60_000;
const MAX = 300;
const cache = new Map<string, { at: number; ans: AskAnswer }>();

export const askCacheKey = (q: string) => q.replace(/[֑-ׇ]/g, "").replace(/["״'׳?!.,]/g, "").replace(/\s+/g, " ").trim().toLowerCase();

export async function cachedAnswer(q: string, deps: Parameters<typeof answerQuestion>[1], now = Date.now()): Promise<{ ans: AskAnswer; cached: boolean }> {
  const key = askCacheKey(q);
  const hit = cache.get(key);
  if (hit && now - hit.at < TTL) return { ans: hit.ans, cached: true };
  const ans = await answerQuestion(q, deps);
  if (cache.size >= MAX) cache.delete(cache.keys().next().value as string);
  cache.set(key, { at: now, ans });
  return { ans, cached: false };
}
