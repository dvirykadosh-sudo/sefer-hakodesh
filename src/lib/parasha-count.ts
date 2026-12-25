import { PARASHOT } from "@/data/parashot";
import { localBook, plainText, verseRef } from "./tanakh-local";

/** מניין הפסוקים והמילים בפרשה, והפסוק הארוך והקצר שבה, מתוך הנוסח השמור */
export function parashaCount(he: string): { verses: number; words: number; long: { ref: string; he: string; n: number }; short: { ref: string; he: string; n: number } } | null {
  const p = PARASHOT.find((x) => x.he === he), book = p && localBook(p.book);
  if (!p || !book) return null;
  const all: { ref: string; he: string; n: number }[] = [];
  for (let c = p.start[0]; c <= p.end[0]; c++) book[c - 1]?.forEach((h, i) => {
    if ((c === p.start[0] && i + 1 < p.start[1]) || (c === p.end[0] && i + 1 > p.end[1])) return;
    const ref = `${p.book}.${c}.${i + 1}`;
    all.push({ ref, he: verseRef(ref), n: plainText(h).replace(/־/g, " ").split(" ").filter((w) => /[א-ת]/.test(w)).length });
  });
  if (!all.length) return null;
  const by = [...all].sort((a, b) => b.n - a.n);
  return { verses: all.length, words: all.reduce((n, x) => n + x.n, 0), long: by[0], short: by[by.length - 1] };
}
