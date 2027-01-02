import "server-only";
import fs from "node:fs";
import path from "node:path";

/** ספריית הספרים הכתובים — נבנית ע״י scripts/build-library.mjs אל content/library/*.json */
/** ייחוס והערות מוצגים רק כשסומנו verified: true — כלומר נבדקו מול המקור */
export type Attribution = { said: string; inName?: string; url?: string; verified: boolean };
export type Footnote = { x: string; url?: string; verified: boolean };
/** הטמעה רשמית של YouTube, לפי מזהה הסרטון */
export type Video = { id: string; title: string; channel?: string; verified: boolean };
export type Block = { t: "h2" | "h3" | "p" | "msg"; x: string; essay?: boolean; by?: Attribution; notes?: Footnote[]; video?: Video };
export type Unit = { ch: number; part?: "full" | "a" | "b"; opening: string; blocks: Block[] };
export type Parasha = { id: string; he: string; from: [number, number]; cover?: string; items: Unit[] };
export type SifrBook = { code: string; he: string; en: string; section: string; cover: string | null; chapters: Unit[]; parashot: Parasha[] };
export type IndexBook = { code: string; he: string; en: string; cover: string | null; count: number; words: number; parashot?: { id: string; he: string; cover: string | null; from: [number, number] }[] };
export type SifrIndex = { generated: string; totalWords: number; totalChapters: number; sections: { id: string; he: string; books: IndexBook[] }[] };

const DIR = path.join(process.cwd(), "content", "library");
const cache = new Map<string, unknown>();

function load<T>(name: string): T | null {
  if (cache.has(name)) return cache.get(name) as T;
  try {
    const v = JSON.parse(fs.readFileSync(path.join(DIR, `${name}.json`), "utf8")) as T;
    cache.set(name, v);
    return v;
  } catch {
    return null;
  }
}

export const getIndex = () => load<SifrIndex>("index");
export function getBook(code: string): SifrBook | null {
  if (!/^[a-z]{2}$/.test(code)) return null;
  return load<SifrBook>(code);
}
export const isTorah = (b: SifrBook) => b.parashot.length > 0;

/** פרק אחד בתורה, גם כשהוא מתחלק בין שתי פרשות: החלקים לפי הסדר, והפרשה ומספר הבלוק שבהם כל חלק מתחיל */
export function torahChapter(b: SifrBook, ch: number): { p: Parasha; it: Unit; base: number }[] {
  return b.parashot.flatMap((p) => {
    let base = 0;
    return p.items.flatMap((it) => { const at = base; base += it.blocks.length; return it.ch === ch ? [{ p, it, base: at }] : []; });
  });
}
/** רשימת הפרקים של ספר, בתורה ובנ״ך כאחד */
export const chapterList = (b: SifrBook): number[] => (isTorah(b) ? [...new Set(b.parashot.flatMap((p) => p.items.map((i) => i.ch)))].sort((x, y) => x - y) : b.chapters.map((c) => c.ch));

/** יחידת קריאה: פרק (נביאים/כתובים) או פרשה (תורה) */
export function unitList(b: SifrBook): { id: string; title: string }[] {
  return isTorah(b) ? b.parashot.map((p) => ({ id: p.id, title: `פרשת ${p.he}` })) : b.chapters.map((c) => ({ id: String(c.ch), title: `פרק ${hebNum(c.ch)}` }));
}

const ONES = ["", "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט"];
const TENS = ["", "י", "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ"];
export function hebNum(n: number): string {
  if (n >= 400) return String(n);
  let s = "";
  let r = n;
  if (r >= 100) { s += "קרש".slice(0, 0) + ["", "ק", "ר", "ש", "ת"][Math.floor(r / 100)]; r %= 100; }
  if (r === 15) return s + "טו";
  if (r === 16) return s + "טז";
  s += TENS[Math.floor(r / 10)] + ONES[r % 10];
  return s.length > 1 ? s.slice(0, -1) + "״" + s.slice(-1) : s + "׳";
}

export const stripNikud = (s: string) => s.replace(/־/g, " ").replace(/[֑-ׇ]/g, "").replace(/[״"׳']/g, "").replace(/\s+/g, " ");

/** חיפוש טקסט בכל הספרים (נרמול בלי ניקוד), עד limit תוצאות */
export function searchAll(q: string, limit = 60) {
  const idx = getIndex();
  const needle = stripNikud(q).trim();
  if (!idx || needle.length < 2) return [];
  const hits: { code: string; book: string; unit: string; label: string; snippet: string }[] = [];
  for (const s of idx.sections) {
    for (const bk of s.books) {
      const b = getBook(bk.code);
      if (!b) continue;
      const units: { id: string; label: string; blocks: Block[] }[] = isTorah(b)
        ? b.parashot.map((p) => ({ id: p.id, label: `פרשת ${p.he}`, blocks: p.items.flatMap((i) => i.blocks) }))
        : b.chapters.map((c) => ({ id: String(c.ch), label: `פרק ${hebNum(c.ch)}`, blocks: c.blocks }));
      for (const u of units) {
        for (const bl of u.blocks) {
          const plain = stripNikud(bl.x);
          const at = plain.indexOf(needle);
          if (at < 0) continue;
          const a = Math.max(0, at - 70);
          hits.push({ code: b.code, book: b.he, unit: u.id, label: u.label, snippet: (a > 0 ? "…" : "") + plain.slice(a, at + needle.length + 110) });
          if (hits.length >= limit) return hits;
          break;
        }
      }
    }
  }
  return hits;
}

export type PdfInfo = { files: Record<string, number>; books: Record<string, string[]>; parashot: Record<string, string>; word?: Record<string, number> };
export const getPdfs = () => load<PdfInfo>("pdfs") ?? { files: {}, books: {}, parashot: {} };

/** תוויות קריאות לקובצי ה-PDF ("כרך 2 מתוך 6") */
export function pdfLabel(name: string, volumes: string[]): string {
  if (name.startsWith("sefer-") && volumes.length === 1) return "הספר השלם";
  const i = volumes.indexOf(name);
  return volumes.length > 1 ? `כרך ${i + 1} מתוך ${volumes.length}` : "הספר המלא";
}
