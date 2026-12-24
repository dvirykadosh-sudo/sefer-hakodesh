import data from "@/data/covers.json";

const COVERS = data as unknown as Record<string, [code: string, color: string]>;

/** הכריכה שציירנו לספר (39 ספרי התנ״ך), לפי שם הספר ב-Sefaria. לשאר הספרים אין ציור */
export function coverOf(en: string): { code: string; color: string; large: string; small: string } | null {
  const c = COVERS[en.replace(/_/g, " ")];
  return c ? { code: c[0], color: c[1], large: `/covers/book-${c[0]}.webp`, small: `/covers/book-${c[0]}-s.webp` } : null;
}

/** צבע השדרה לפי קוד הספר, מתוך הציור */
const COLOR = new Map(Object.values(COVERS));
export const coverColor = (code: string): string | undefined => COLOR.get(code);

/** הגרסה הקטנה של כריכה (ספר או פרשה) */
export const smallCover = (src: string): string => src.replace(/(-s)?\.webp$/, "-s.webp");
