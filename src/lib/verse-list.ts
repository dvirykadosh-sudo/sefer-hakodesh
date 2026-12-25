import VERSES from "@/data/cover-verses.json";
import { getIndex } from "./sifrei";
/** פסוקי הכריכות עם שם הספר. נבדקו מול Sefaria כשנבנו הכריכות */
export function verseList(): [string, string][] {
  const he = new Map((getIndex()?.sections ?? []).flatMap((s) => s.books).map((b) => [b.code, b.he]));
  return Object.entries(VERSES as Record<string, string>).filter(([c]) => he.has(c)).map(([c, v]) => [v, he.get(c)!]);
}
