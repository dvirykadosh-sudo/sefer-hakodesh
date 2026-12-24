import { answerQuestion, type AskAnswer } from "./ask";

/** מטמון שרת קצר לתשובות "שאל": אותה שאלה בתוך 10 דקות לא פונה שוב ל-Sefaria. */
const TTL = 10 * 60_000;
const MAX = 300;
const cache = new Map<string, { at: number; ans: AskAnswer }>();

export const askCacheKey = (q: string) => q.replace(/[֑-ׇ]/g, "").replace(/["״'׳?!.,]/g, "").replace(/\s+/g, " ").trim().toLowerCase();

export async function cachedAnswer(q: string, deps: Parameters<typeof answerQuestion>[1], now = Date.now()): Promise<{ ans: AskAnswer; cached: boolean }> {
  if (deps.only) return { ans: await answerQuestion(q, deps), cached: false };
  const key = askCacheKey(q);
  const hit = cache.get(key);
  if (hit && now - hit.at < TTL) return { ans: hit.ans, cached: true };
  const ans = await answerQuestion(q, deps);
  // תשובה שחלק ממנה לא נטען לא נשמרת, כדי שניסיון חוזר באמת ינסה שוב
  if (ans.problems.length) return { ans, cached: false };
  if (cache.size >= MAX) cache.delete(cache.keys().next().value as string);
  cache.set(key, { at: now, ans });
  return { ans, cached: false };
}
