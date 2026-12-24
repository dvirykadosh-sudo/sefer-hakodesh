import { rng, shuffle } from "./puzzles";

export interface Choice { q: string; a: string; o: string[] }
/** שאלות רב ברירה: ארבע תשובות שונות, אחת נכונה. שאלה שהתשובה כתובה בתוכה לא נכנסת */
export function choices(pairs: { q: string; a: string }[], n: number, seed: string): Choice[] {
  const r = rng(seed), all = [...new Set(pairs.map((p) => p.a))];
  if (all.length < 4) return [];
  return shuffle(pairs.filter((p) => !p.q.includes(p.a)), r).slice(0, n).map((p) => ({ ...p, o: shuffle([p.a, ...shuffle(all.filter((x) => x !== p.a), r).slice(0, 3)], r) }));
}
/** לוחות בינגו: ארבע על ארבע, בלי מילה כפולה בלוח */
export const bingo = (words: string[], boards: number, seed: string): string[][] => { const r = rng(seed), u = [...new Set(words)]; return u.length < 16 ? [] : Array.from({ length: boards }, () => shuffle(u, r).slice(0, 16)); };
