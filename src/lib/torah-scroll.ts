// הטקסט כמו בספר תורה: פרשיות פתוחות וסתומות, שירות, אותיות גדולות וקטנות, נקודות ונונים הפוכות.
// הכול נקרא מסימני המסורה שבטקסט השמור (content/tanakh), בלי רשימות מוקלדות.
import { PARASHOT } from "@/data/parashot";
import ALIYOT from "@/data/aliyot.json";
import { localBook } from "./tanakh-local";

const IDS = Object.keys(ALIYOT).filter((k) => /^(gn|ex|lv|nu|dt)\//.test(k));
export type Bit = { t: string; v?: string; end?: "p" | "s"; clause?: boolean };
export type Block = { kind: "text" | "sea" | "haazinu"; bits: Bit[]; rows?: string[][] };

/** מנקה את תגיות המקור, ומשאיר רק אות גדולה, אות קטנה ונון הפוכה */
function clean(html: string, nikud: boolean): string {
  let h = html
    .replace(/<span class="mam-spi-(?:pe|samekh)">[^<]*<\/span>/g, "")
    .replace(/<span class="mam-kq-q">[\s\S]*?<\/span>/g, nikud ? "$&" : "")
    .replace(/<span class="mam-kq-k">\(?([\s\S]*?)\)?<\/span>/g, nikud ? "" : "$1")
    .replace(/<span class="mam-kq-q">\[?([\s\S]*?)\]?<\/span>/g, "$1")
    .replace(/<span class="mam-spi-invnun">([^<]*)<\/span>/g, "[[n]]$1[[/n]]")
    .replace(/<big>([^<]*)<\/big>/g, "[[b]]$1[[/b]]")
    .replace(/<small>([א-ת][^<]*)<\/small>/g, "[[s]]$1[[/s]]")
    .replace(/<[^>]*>/g, "")
    .replace(/&thinsp;|&nbsp;/g, " ")
    .replace(/[׀|]/g, " ");
  if (nikud) h = h.replace(/\u05bd(?=\u05c3)/g, "");
  // בספר תורה אין ניקוד, טעמים, מקפים וסופי פסוקים; הנקודות שמעל האותיות נשארות
  else h = h.replace(/[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c7\u034f\u200d\u200c]/g, "").replace(/־/g, " ").replace(/[׃]/g, "");
  return h.replace(/\[\[(\/?)([nbs])\]\]/g, (_, c: string, k: string) => (c ? "</i>" : `<i class="st-${k}">`)).replace(/\s+/g, " ").trim();
}

const ACC = ["\u0591", "\u0592", "\u0594", "\u0595", "\u05ae", "\u0597", "\u0599", "\u05a1", "\u059b"];
/** שורה וטור: במקור מסומן רק הרווח שבתוך השורה, ומעבר השורה נקבע לפי הטעם המפסיק (האזינו) או לפי המילה הבודדת שבקצה (שירת הים) */
function halve(raw: string): [string, string] {
  const w = raw.trim().split(/\s+/), rams = w.findIndex((x) => x.replace(/[^א-ת]/g, "") === "ואילים");
  if (rams >= 0) return [w.slice(0, rams + 1).join(" "), w.slice(rams + 1).join(" ")];
  for (const a of ACC) { const i = w.findIndex((x, k) => k < w.length - 1 && x.includes(a)); if (i >= 0) return [w.slice(0, i + 1).join(" "), w.slice(i + 1).join(" ")]; }
  return [raw, ""];
}
function songRows(raws: string[], kind: "sea" | "haazinu"): string[][] {
  const parts = raws.join(" ").replace(/<span class="mam-spi-(?:pe|samekh)">[^<]*<\/span>|<br>/g, "").split(/(?:&nbsp;){4,}/).map((x) => x.replace(/&nbsp;/g, " ").trim()).filter(Boolean);
  if (kind === "haazinu") {
    // סוף פסוק בלי רווח אחריו הוא סוף שורה; שאר החלקים שבאמצע מתחלקים לשניים
    const rows: string[][] = []; let row: string[] = [];
    parts.forEach((p, i) => {
      if (i === 0) { row = [p]; return; }
      const end = p.indexOf("׃"), [a, b] = end >= 0 && end < p.length - 1 ? [p.slice(0, end + 1), p.slice(end + 1)] : i === parts.length - 1 ? [p, ""] : halve(p);
      rows.push([...row, a]); row = b.trim() ? [b] : [];
    });
    if (row.length) rows.push(row);
    return rows;
  }
  const words = (s: string) => s.replace(/־/g, "־ ").split(/\s+/), rows: string[][] = [], w0 = words(parts[0]);
  rows.push([w0.slice(0, -1).join(" ")]);
  let row = [w0[w0.length - 1]];
  for (let i = 1; i < parts.length; i++) {
    const w = words(parts[i]), k = (i - 1) % 3;
    if (k === 0) row.push(parts[i]);
    else if (k === 1) { rows.push([...row, w[0]]); row = [w.slice(1).join(" ")]; }
    else { const c = i >= parts.length - 2 ? 3 : w.length - 1; rows.push([...row, w.slice(0, c).join(" ")]); row = [w.slice(c).join(" ")]; }
  }
  rows.push(row);
  return rows.map((r) => r.map((x) => x.replace(/־ /g, "־")));
}

export interface ScrollPart { he: string; book: string; n: number; aliyah: number; from: [number, number]; to: [number, number]; blocks: Block[] }
/** עלייה אחת בפרשה (0 = כל הפרשה) */
export function scrollPart(n: number, aliyah: number, nikud: boolean): ScrollPart | null {
  const p = PARASHOT[n - 1], al = (ALIYOT as unknown as Record<string, number[][]>)[IDS[n - 1]];
  const chapters = p && localBook(p.book);
  if (!p || !al || !chapters || aliyah < 0 || aliyah > al.length) return null;
  const a = aliyah ? al[aliyah - 1] : [al[0][0], al[0][1], al[al.length - 1][2], al[al.length - 1][3]];
  const blocks: Block[] = [];
  for (let c = a[0]; c <= a[2]; c++) {
    const vs = chapters[c - 1] ?? [];
    for (let v = c === a[0] ? a[1] : 1; v <= (c === a[2] ? a[3] : vs.length); v++) {
      const raw = vs[v - 1];
      if (!raw) continue;
      const kind = p.book === "Exodus" && c === 15 && v <= 19 ? "sea" : p.book === "Deuteronomy" && c === 32 && v <= 43 ? "haazinu" : "text";
      let b = blocks[blocks.length - 1];
      if (!b || b.kind !== kind) blocks.push((b = { kind, bits: [] }));
      const parts = kind === "text" ? raw.split(/(<span class="mam-spi-(?:pe|samekh)">[^<]*<\/span>)/) : raw.replace(/<span class="mam-spi-(?:pe|samekh)">[^<]*<\/span>/g, "").split(/(?:&nbsp;){4,}/);
      let first = true;
      for (const x of parts) {
        const m = x.match(/^<span class="mam-spi-(pe|samekh)">/);
        if (m) { const last = b.bits[b.bits.length - 1]; if (last) last.end = m[1] === "pe" ? "p" : "s"; continue; }
        const t = clean(x, nikud);
        if (!t) continue;
        b.bits.push({ t, ...(first ? { v: `${c}:${v}` } : {}), ...(kind !== "text" ? { clause: true } : {}) });
        first = false;
      }
    }
  }
  for (const b of blocks) if (b.kind !== "text") {
    // השירה מוצגת תמיד מתחילתה, כדי שהשורות יישארו במקומן
    const raws = b.kind === "sea" ? localBook("Exodus")![14].slice(0, 19) : localBook("Deuteronomy")![31].slice(0, 43);
    b.rows = songRows(raws, b.kind).map((r) => r.map((x) => clean(x, nikud)));
    b.bits = [];
  }
  return { he: p.he, book: p.book, n, aliyah, from: [a[0], a[1]], to: [a[2], a[3]], blocks };
}
export const aliyotCount = (n: number) => (ALIYOT as unknown as Record<string, number[][]>)[IDS[n - 1]]?.length ?? 0;
