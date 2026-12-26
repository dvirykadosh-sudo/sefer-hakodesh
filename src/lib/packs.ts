import "server-only";
import { createHash } from "node:crypto";
import { BOOKS } from "./catalog";
import { mishnahText, TRACTATES } from "./mishnah-local";
import { localBook, plainText, TANAKH } from "./tanakh-local";
import type { PackBook } from "./packs-client";
const clean = (s: string) => s.replace(/<[^>]*>/g, "").replace(/&nbsp;|&thinsp;/g, " ").replace(/\s+/g, " ").trim();
const cache = new Map<string, string>();
const TORAH = new Set(["Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy"]);
/** תוכן ספר אחד: מערך פרקים, בטקסט נקי */
export function packFile(code: string): string | null {
  if (cache.has(code)) return cache.get(code)!;
  const b = BOOKS.find((x) => x.en.replace(/ /g, "_") === code && (x.corpus === "TANAKH" || x.corpus === "MISHNAH"));
  const t = !b ? null : b.corpus === "TANAKH" ? localBook(b.en)?.map((c) => c.map(plainText)) : mishnahText(b).map((c) => c.map(clean));
  if (!b || !t?.length) return null;
  const s = JSON.stringify(t); cache.set(code, s); return s;
}
let list: PackBook[] | null = null;
/** רשימת הספרים, עם חתימת SHA-256 לכל קובץ: לפיה הדפדפן בודק שהקובץ הגיע שלם, ומוריד מחדש רק מה שהשתנה */
export const packList = () => (list ??= [...TANAKH, ...TRACTATES].flatMap((b) => {
  const code = b.en.replace(/ /g, "_"), s = packFile(code); if (!s) return [];
  return [{ code, he: b.he.replace(/^משנה /, ""), p: b.corpus === "MISHNAH" ? "mishnah" : TORAH.has(b.en) ? "torah" : "nach", n: Buffer.byteLength(s), sha: createHash("sha256").update(s).digest("hex") } as PackBook];
}));
