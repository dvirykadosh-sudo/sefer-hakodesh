import { bareWord, rng, shuffle, softName } from "./puzzles";

/** תשחץ: ההגדרה כתובה במשבצת עצמה, והחץ מראה לאן כותבים. עמודה 0 היא הימנית */
export interface Clue { w: string; clue: string }
export type ArrowCell = { k: "l"; ch: string } | { k: "c"; a?: string; d?: string };
export interface Arrow { w: number; h: number; cells: (ArrowCell | null)[][]; words: Clue[] }

const HOLY = /יהוה|אלה|אדני|שדי|צבאות|^אל$/;
/** הגדרות מתוך הפסוקים: כמה מילים מן הפסוק וקו במקום המילה החסרה. לכן התשובה ודאית */
export function verseClues(verses: string[], seed: string): Clue[] {
  const r = rng(seed), out: Clue[] = [], seen = new Set<string>();
  for (const v of shuffle(verses, r)) {
    const w = softName(v).replace(/־/g, " ").replace(/[׃:,.;]/g, "").split(/\s+/).filter(Boolean);
    const can = w.map((_, i) => i).filter((i) => { const b = bareWord(w[i]); return i > 0 && i < w.length - 1 && b.length >= 3 && b.length <= 6 && !HOLY.test(b) && !w[i].includes("׳") && !seen.has(b); });
    if (!can.length) continue;
    const i = can[Math.floor(r() * can.length)], bare = (x: string) => x.replace(/[\u0591-\u05c7]/g, "");
    const clue = `${bare(w[i - 1])} ___ ${bare(w[i + 1])}`, long = i > 1 ? `${bare(w[i - 2])} ${clue}` : clue;
    if (clue.length > 19) continue;
    seen.add(bareWord(w[i])); out.push({ w: bareWord(w[i]), clue: long.length <= 21 ? long : clue });
  }
  return out;
}

export function arrowPuzzle(list: Clue[], w: number, h: number, seed: string, tries = 120): Arrow {
  let best: Arrow = { w, h, cells: [], words: [] };
  for (let t = 0; t < tries; t++) {
    const r = rng(`${seed}${t}`), g: (ArrowCell | null)[][] = Array.from({ length: h }, () => Array<ArrowCell | null>(w).fill(null)), used: Clue[] = [];
    const L = (y: number, x: number) => { const c = g[y]?.[x]; return c?.k === "l" ? c.ch : null; };
    const fits = (s: string, y: number, x: number, dy: number, dx: number): number => {
      const cy = y - dy, cx = x - dx; if (cy < 0 || cx < 0) return -1;
      const c = g[cy][cx]; if (c && (c.k === "l" || (dx ? c.a : c.d))) return -1;
      const ey = y + dy * s.length, ex = x + dx * s.length;
      if (ey > h || ex > w || y + dy * (s.length - 1) >= h || x + dx * (s.length - 1) >= w) return -1;
      if (L(ey, ex)) return -1;
      let cross = 0;
      for (let i = 0; i < s.length; i++) {
        const yy = y + dy * i, xx = x + dx * i, q = g[yy][xx];
        if (q?.k === "c") return -1;
        if (q) { if (q.ch !== s[i]) return -1; cross++; continue; }
        if (L(yy + dx, xx + dy) || L(yy - dx, xx - dy)) return -1;
      }
      return cross === s.length ? -1 : cross;
    };
    const put = (c: Clue, y: number, x: number, dy: number, dx: number) => {
      const o = g[y - dy][x - dx] as { k: "c"; a?: string; d?: string } | null;
      g[y - dy][x - dx] = { ...(o ?? { k: "c" }), [dx ? "a" : "d"]: c.clue };
      [...c.w].forEach((ch, i) => { g[y + dy * i][x + dx * i] = { k: "l", ch }; });
      used.push(c);
    };
    const words = shuffle(list, r);
    for (let round = 0; round < 2; round++) for (const c of words) {
      if (used.includes(c)) continue;
      let top = -1, at: [number, number, number, number][] = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (const [dy, dx] of [[0, 1], [1, 0]]) {
        const n = fits(c.w, y, x, dy, dx);
        if (n < 0 || (used.length && n === 0)) continue;
        if (n > top) { top = n; at = []; }
        if (n === top) at.push([y, x, dy, dx]);
      }
      if (at.length) { const p = at[Math.floor(r() * at.length)]; put(c, ...p); }
    }
    if (used.length > best.words.length) best = { w, h, cells: g, words: used };
  }
  return best;
}
