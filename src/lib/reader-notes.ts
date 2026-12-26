// הכנה לבעל קורא: מה דורש תשומת לב בכל פרשה, מתוך הנוסח השמור בלבד.
import { PARASHOT } from "@/data/parashot";
import { localBook, plainText } from "./tanakh-local";
export interface At { ref: string; c: number; v: number }
export interface Kri extends At { k: string; q: string }
export interface Pair { a: string; na: number; b: string; at: At }
export interface Rare extends At { name: string; w: string }
const clean = (s: string) => s.replace(/[\u0591-\u05af\u05bd\u05bf\u05c0\u05c3]/g, "").replace(/[^\u05b0-\u05c7א-ת ]/g, "").trim();
const bare = (s: string) => s.replace(/[^א-ת]/g, "");
const RARE: [string, string][] = [["\u0593", "שלשלת"], ["\u059f", "קרני פרה"], ["\u05aa", "ירח בן יומו"], ["\u05a6", "מרכא כפולה"]];
/** שתי צורות שההבדל ביניהן הוא רק קמץ של סוף עניין, ו״בגד כפת״ בתחילת מילה, אינן מבלבלות */
const pause = (s: string) => s.normalize("NFD").replace(/^(.[\u05c1\u05c2]?[\u05b0-\u05bb]?)\u05bc/, "$1").replace(/\u05b0(?=\u05da\u05b8$)/, "\u05b6").replace(/[\u05b2\u05b6\u05b7\u05b8]/g, "a");
export function readerNotes(n: number) {
  const p = PARASHOT[n - 1], book = p && localBook(p.book);
  if (!book) return null;
  const kri: Kri[] = [], rare: Rare[] = [], seen = new Map<string, Map<string, At[]>>();
  let verses = 0;
  for (let c = p.start[0]; c <= p.end[0]; c++) book[c - 1]?.forEach((h, i) => {
    const v = i + 1;
    if ((c === p.start[0] && v < p.start[1]) || (c === p.end[0] && v > p.end[1])) return;
    verses++;
    const at = { ref: `${p.book}.${c}.${v}`, c, v };
    for (const m of h.matchAll(/mam-kq-k">\(?([^<)]*)\)?<\/span>\s*<span class="mam-kq-q">\[?([^<\]]*)/g)) kri.push({ ...at, k: bare(m[1]), q: clean(m[2]) });
    const text = plainText(h);
    for (const w0 of text.replace(/־/g, " ").split(/\s+/)) {
      for (const [ch, name] of RARE) if (w0.includes(ch)) rare.push({ ...at, name, w: w0.replace(/[׃׀]/g, "") });
      const w = clean(w0), k = bare(w);
      if (k.length < 3) continue;
      const m = seen.get(k) ?? new Map<string, At[]>();
      seen.set(k, m.set(w, [...(m.get(w) ?? []), at]));
    }
  });
  const pairs: Pair[] = [];
  for (const m of seen.values()) {
    const l = [...m].sort((a, b) => b[1].length - a[1].length), top = l[0];
    for (const [w, at] of l.slice(1)) if (at.length <= 2 && pause(w) !== pause(top[0])) pairs.push({ a: top[0], na: top[1].length, b: w, at: at[0] });
  }
  pairs.sort((x, y) => x.at.c - y.at.c || x.at.v - y.at.v);
  return { p, verses, kri, rare, pairs };
}
