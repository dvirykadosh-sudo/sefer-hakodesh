import type { Block } from "./sifrei";
const sentences = (x: string) => x.match(/[^.!?]+[.!?]+[״"]?/g)?.map((s) => s.trim()).filter((s) => s.split(" ").length > 3) ?? [];
const cut = (s: string, n = 24) => { const w = s.split(/\s+/); return w.length > n ? `${w.slice(0, n).join(" ").replace(/[,:;]$/, "")}…` : s; };
/** שלוש שורות מתוך המאמר עצמו: השאלה שבה הוא פותח, הדרך שהוא עובר, ובמה הוא מסיים. שום משפט אינו נכתב מחדש */
export function essaySummary(blocks: Block[]): [string, string][] | null {
  const ps = blocks.filter((b) => b.t === "p").map((b) => b.x), all = ps.flatMap(sentences);
  if (all.length < 8) return null;
  const q = all.slice(0, 14).find((s) => s.endsWith("?") && s.split(" ").length > 4) ?? all[0], end = [...all].reverse().find((s) => !/^(שלוש|שתי|ארבע) שאלות|^שאלות/.test(s))!, heads = blocks.filter((b) => b.t === "h3").map((b) => b.x);
  const first = ps.slice(1, -1).map((p) => sentences(p)[0]).filter(Boolean), mid = heads.length > 1 ? heads.join(", ") : first[Math.floor(first.length / 2)];
  if (!mid || new Set([q, mid, end]).size < 3) return null;
  return [[q.endsWith("?") ? "שואלים" : "פותחים", cut(q)], ["בדרך", cut(mid, 28)], ["מסיימים", cut(end)]];
}
