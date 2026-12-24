/** חידות לדפי ילדים וכיתה. הכול לפי זרע קבוע, כדי שאותו דף ייראה אותו הדבר בכל טעינה */
export function rng(seed: string): () => number {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle<T>(list: readonly T[], r: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const bareWord = (w: string) => w.replace(/[\u0591-\u05c7]/g, "").replace(/[^א-ת]/g, "");
/** השם המפורש כ"ה׳", לדפים שמודפסים ומחולקים לילדים */
export const softName = (s: string) => s.replace(/(^|[^א-ת\u0591-\u05bd\u05bf-\u05c7])([ולבכמש]?[\u05b0-\u05bc]*)י[\u0591-\u05c7]*ה[\u0591-\u05c7]*ו[\u0591-\u05c7]*ה[\u0591-\u05c7]*(?![א-ת])/g, "$1$2ה׳");

export interface WordSearch { grid: string[][]; cells: Record<string, [number, number][]> }
/** תפזורת: מילים מימין לשמאל, מלמעלה למטה, ובגיל גדול גם באלכסון. עמודה 0 היא הימנית */
export function wordSearch(words: string[], size: number, seed: string, diagonal = false): WordSearch {
  const r = rng(seed);
  const dirs = diagonal ? [[0, 1], [1, 0], [1, 1]] : [[0, 1], [1, 0]];
  for (let round = 0; round < 60; round++) {
    const grid: (string | null)[][] = Array.from({ length: size }, () => Array<string | null>(size).fill(null));
    const cells: WordSearch["cells"] = {};
    const ok = [...words].sort((a, b) => b.length - a.length).every((w) => {
      for (let k = 0; k < 200; k++) {
        const [dy, dx] = dirs[Math.floor(r() * dirs.length)];
        const y = Math.floor(r() * (size - dy * (w.length - 1)));
        const x = Math.floor(r() * (size - dx * (w.length - 1)));
        const at = [...w].map((_, i): [number, number] => [y + dy * i, x + dx * i]);
        if (at.some(([a, b]) => a >= size || b >= size) || at.some(([a, b], i) => grid[a][b] !== null && grid[a][b] !== w[i])) continue;
        at.forEach(([a, b], i) => { grid[a][b] = w[i]; });
        cells[w] = at;
        return true;
      }
      return false;
    });
    if (!ok) continue;
    const abc = "אבגדהוזחטילמנסעפצקרשת";
    return { grid: grid.map((row) => row.map((c) => c ?? abc[Math.floor(r() * abc.length)])), cells };
  }
  return { grid: [], cells: {} };
}

/** השמטת מילים מפסוק. מחזיר את החלקים (null במקום מילה חסרה) ואת המילים לפי הסדר */
export function cloze(verse: string, n: number, r: () => number): { parts: (string | null)[]; missing: string[] } {
  const words = verse.split(" ").filter(Boolean);
  const can = shuffle(words.map((w, i) => i).filter((i) => i > 0 && !words[i].includes("־") && !words[i].includes("׳") && bareWord(words[i]).length >= 3), r)
    .reduce<number[]>((a, i) => (a.length < n && !a.some((x) => Math.abs(x - i) < 2) ? [...a, i] : a), []);
  const set = new Set(can);
  return { parts: words.map((w, i) => (set.has(i) ? null : w)), missing: words.filter((_, i) => set.has(i)).map((w) => w.replace(/[׃:.,]/g, "")) };
}

/** רק שאלות "כמה" ו"מי" מתאימות לבחירה מרובה: לשאר אין מסיחים שנראים אפשריים */
export const isChoice = (q: string, a: string) => /^(כמה|מי) /.test(q) && !/^(כפול|חמישית|ברכה וקללה)$/.test(a);
/** מסיחים מאותו סוג שאלה, בלי תשובה שחולקת שם עם הנכונה ("יהושע" מול "יהושע וכלב") */
export function distractors(q: string, a: string, facts: readonly (readonly [string, string, string])[]): string[] {
  const words = (x: string) => x.split(" ").map((w) => w.replace(/^ו(?=...)/, "").slice(0, 5));
  const mine = words(a), kind = q.split(" ")[0];
  return [...new Set(facts.filter((f) => f[0].split(" ")[0] === kind && isChoice(f[0], f[1]) && !words(f[1]).some((w) => mine.includes(w))).map((f) => f[1]))];
}
