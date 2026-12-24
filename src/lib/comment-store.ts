// טקסטי המפרשים המרכזיים ששמורים אצלנו (רישיון פתוח בלבד; scripts/gen-comments.mjs).
// כל חיבור הוא קובץ של פרקים דחוסים, וקוראים ממנו רק את הפרק שצריך.
import fs from "node:fs";
import path from "node:path";
import { brotliDecompressSync } from "node:zlib";

interface Work { f: string; t: 0 | 1; v: string; l: string; o: number[] }
const DIR = path.join(process.cwd(), "content", "comments");
const MAX_CHAPTERS = 240;
let index: Record<string, Work> | null = null;
const chapters = new Map<string, unknown>();

function works(): Record<string, Work> {
  if (!index) {
    try { index = JSON.parse(fs.readFileSync(path.join(DIR, "index.json"), "utf8")) as Record<string, Work>; } catch { index = {}; }
  }
  return index;
}

/** מיקום הפרק במערך: "3" הוא 2, ובתלמוד "2a" הוא 2 (המערך מתחיל מדף א) */
export function chapterIndex(address: string, talmud: boolean): number | null {
  const m = /^(\d+)([ab]?)$/.exec(address);
  if (!m || Boolean(m[2]) !== talmud) return null;
  return talmud ? (Number(m[1]) - 1) * 2 + (m[2] === "b" ? 1 : 0) : Number(m[1]) - 1;
}

function chapter(w: Work, i: number): unknown {
  const [from, to] = [w.o[i], w.o[i + 1]];
  if (from === undefined || to === undefined || to <= from) return null;
  const key = `${w.f}:${i}`;
  const hit = chapters.get(key);
  if (hit !== undefined) { chapters.delete(key); chapters.set(key, hit); return hit; }
  const buf = Buffer.alloc(to - from);
  const fd = fs.openSync(path.join(DIR, `${w.f}.bin`), "r");
  try { fs.readSync(fd, buf, 0, buf.length, from); } finally { fs.closeSync(fd); }
  const v = JSON.parse(brotliDecompressSync(buf).toString("utf8")) as unknown;
  chapters.set(key, v);
  if (chapters.size > MAX_CHAPTERS) chapters.delete(chapters.keys().next().value!);
  return v;
}

/** הצומת של פירוש אחד ("Rashi on Genesis 1:3:2"), או undefined אם אינו שמור */
export function localComment(ref: string): unknown {
  const m = /^(.+) (\d+[ab]?)((?::\d+)+)$/.exec(ref);
  const w = m && works()[m[1]];
  if (!m || !w) return undefined;
  const i = chapterIndex(m[2], w.t === 1);
  if (i === null) return undefined;
  try {
    let node = chapter(w, i);
    for (const p of m[3].slice(1).split(":")) node = Array.isArray(node) ? node[Number(p) - 1] : undefined;
    return node ?? undefined;
  } catch {
    return undefined; // קובץ חסר או פגום: נטען מ-Sefaria
  }
}

/** המהדורות ששמורות אצלנו ודורשות ייחוס, לדף הקרדיטים */
export function creditedEditions(): { version: string; license: string }[] {
  const out = new Map<string, string>();
  for (const w of Object.values(works())) if (w.l.startsWith("CC-BY")) out.set(w.v, w.l);
  return [...out].map(([version, license]) => ({ version, license })).sort((a, b) => (a.version < b.version ? -1 : 1));
}
