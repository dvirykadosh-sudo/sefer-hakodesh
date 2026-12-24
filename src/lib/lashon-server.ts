import "server-only";
import fs from "node:fs";
import path from "node:path";

/** צורת מילה בתנ״ך: [ניקוד נפוץ (0 = בלי ניקוד), מספר הופעות, מקום ראשון בתורה, מקום אחרון בתורה] */
type Row = [string | 0, number, string?, string?];
let mem: Record<string, Row> | null = null;
const words = () => (mem ??= JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "lashon", "tanakh-words.json"), "utf8")) as Record<string, Row>);
const TORAH = ["Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy"];
const bare = (s: string) => s.replace(/[֑-ׇ]/g, "");
const PREFIX: Record<string, string> = { ו: "וְ", ב: "בְּ", ל: "לְ", כ: "כְּ", מ: "מִ", ש: "שֶׁ", ה: "הַ" };

/** ניקוד בסיסי לפי הצורה הנפוצה בתנ״ך. מילה שלא מופיעה בתנ״ך נשארת בלי ניקוד */
export function autoNikud(text: string): { text: string; known: number; total: number } {
  const w = words();
  let known = 0;
  let total = 0;
  const out = text.replace(/[א-ת][א-ת֑-ׇ]*/g, (m) => {
    total++;
    if (/[ְ-ׇ]/.test(m)) return known++, m;
    const r = w[m];
    if (r?.[0]) return known++, r[0];
    // אות שימוש + מילה מוכרת
    const rest = w[m.slice(1)];
    if (m.length > 3 && PREFIX[m[0]] && rest?.[0]) return known++, PREFIX[m[0]] + (m[0] === "ה" ? rest[0] : rest[0].replace(/^([בגדכפת])ּ/, "$1"));
    return m;
  });
  return { text: out, known, total };
}

/** הצורות בטקסט שמופיעות פעם אחת בכל התנ״ך */
export function rareWords(text: string): string[] {
  const w = words();
  const list = text.replace(/<[^>]+>/g, " ").split(/[\s־׀]+/).map((x) => bare(x).replace(/[^א-ת]/g, "")).filter((x) => x.length > 1);
  return [...new Set(list.filter((x) => w[x]?.[1] === 1))];
}

export interface TorahWord { word: string; count: number; first: string | null; last: string | null; forms: string[] }
const at = (p?: string) => {
  if (!p) return null;
  const [b, c, v] = p.split(".").map(Number);
  return `${TORAH[b]}.${c}.${v}`;
};
const cmp = (a: string, b: string) => {
  const [x, y] = [a.split(".").map(Number), b.split(".").map(Number)];
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};
/** איפה מופיעה מילה לראשונה ולאחרונה בתורה. root: גם צורות שהאותיות האלה רצופות בהן */
export function torahWord(q: string, root = false): TorahWord | null {
  const k = bare(q).replace(/[^א-ת]/g, "");
  if (k.length < 2) return null;
  const w = words();
  const hits = root ? Object.entries(w).filter(([x]) => x.includes(k)) : w[k] ? [[k, w[k]] as [string, Row]] : [];
  if (!hits.length) return { word: k, count: 0, first: null, last: null, forms: [] };
  const firsts = hits.flatMap(([, r]) => (r[2] ? [r[2]] : [])).sort(cmp);
  const lasts = hits.flatMap(([, r]) => (r[3] ?? r[2] ? [(r[3] ?? r[2])!] : [])).sort(cmp);
  return { word: k, count: hits.reduce((n, [, r]) => n + r[1], 0), first: at(firsts[0]), last: at(lasts[lasts.length - 1]), forms: hits.sort((a, b) => b[1][1] - a[1][1]).slice(0, 24).map(([x, r]) => r[0] || x) };
}
