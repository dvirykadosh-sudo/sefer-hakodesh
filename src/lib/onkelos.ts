import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { localBook, plainText } from "./tanakh-local";
import { softName } from "./puzzles";
/** תרגום אונקלוס, לפי התאג׳ התימני (ויקיטקסט, CC BY-SA). הזיווג בין המילים נעשה רק בפסוק שמספר המילים בו שווה בשתי השפות */
let data: Record<string, string[][]> | null = null;
export const TORAH5 = ["Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy"];
export const onkelos = () => (data ??= JSON.parse(readFileSync(join(process.cwd(), "content", "targum", "onkelos.json"), "utf8")) as Record<string, string[][]>);
const split = (s: string) => s.replace(/[\u0591-\u05af\u05bd\u05c0\u034f]/g, "").replace(/־/g, " ").replace(/[^\u05b0-\u05c7א-ת׳״ ]/g, " ").replace(/\u05c3/g, "").trim().split(/\s+/).filter((w) => /[א-ת]/.test(w));
const bare = (s: string) => s.replace(/[\u0591-\u05c7]/g, "");
const NAME = /^(יי|יהוה|ייי)$/;
export interface TVerse { n: number; he: string; ar: string; pairs: [string, string][] | null }
export function targumChapter(book: string, c: number): TVerse[] | null {
  const a = onkelos()[book]?.[c - 1], h = localBook(book)?.[c - 1];
  if (!a || !h) return null;
  return h.map((v, i) => { const t = plainText(v), x = split(t), y = split(a[i] ?? ""), soft = (w: string) => (NAME.test(bare(w)) ? "ה׳" : softName(w)); return { n: i + 1, he: softName(t.replace(/[\u0591-\u05af\u05bd\u05c0\u034f]/g, "")), ar: softName((a[i] ?? "").replace(/יְיָ|יי/g, "ה׳")), pairs: x.length === y.length && x.length > 0 ? x.map((w, k) => [soft(w), soft(y[k])]) : null }; });
}
let freq: { ar: string; he: string; n: number; share: number; ex: string }[] | null = null;
/** המילים הארמיות שחוזרות הכי הרבה, והמילה העברית שהן מתרגמות ברוב המקומות */
export function targumWords() {
  if (freq) return freq;
  const tot = new Map<string, number>(), pair = new Map<string, Map<string, [number, string]>>(), voc = new Map<string, Map<string, number>>();
  for (const b of TORAH5) onkelos()[b].forEach((ch, c) => { const h = localBook(b)![c]; ch.forEach((v, i) => { const y = split(v), x = split(plainText(h[i] ?? "")), same = x.length === y.length; y.forEach((w, k) => { const q = bare(w); tot.set(q, (tot.get(q) ?? 0) + 1); const m = voc.get(q) ?? new Map<string, number>(); m.set(w, (m.get(w) ?? 0) + 1); voc.set(q, m); if (same) { const p = pair.get(q) ?? new Map<string, [number, string]>(), e = p.get(bare(x[k])) ?? [0, `${b}.${c + 1}.${i + 1}`]; e[0]++; p.set(bare(x[k]), e); pair.set(q, p); } }); }); });
  freq = [...tot].filter(([w, n]) => n >= 24 && !NAME.test(w)).flatMap(([w, n]) => {
    const p = [...(pair.get(w) ?? [])].sort((a, b) => b[1][0] - a[1][0]), sum = p.reduce((s, x) => s + x[1][0], 0);
    if (!p.length || p[0][0] === w || sum < 8 || p[0][1][0] / sum < 0.6) return [];
    return [{ ar: [...voc.get(w)!].sort((a, b) => b[1] - a[1])[0][0], he: p[0][0].replace(/^יהוה$/, "ה׳"), n, share: p[0][1][0] / sum, ex: p[0][1][1] }];
  }).sort((a, b) => b.n - a.n);
  return freq;
}
