// טקסטים שרישיונם אינו מתיר לנו להציגם: קהתי (זכויות יוצרים) ושטיינזלץ (CC-BY-NC)
import type { RawText } from "./sefaria";

export const PROTECTED_COMMENTATORS = new Set(["Steinsaltz", "Kehati"]);
export const isProtectedRef = (ref: string) => /^(Steinsaltz|Kehati)[ _]/.test(ref);

/** נוסח המשנה מן העותק שאצלנו (ראם, וילנא — נחלת הכלל). null: ההפניה אינה למשנה. ברירת המחדל של Sefaria היא קהתי המוגן */
export async function openMishnah(ref: string): Promise<string | string[] | null> {
  const m = /^((?:Mishnah_|Pirkei_)[A-Za-z_]+?)[._](\d+)(?:[.:](\d+)(?:-(\d+))?)?$/.exec(ref.replace(/ /g, "_"));
  if (!m) return null;
  const { tractate, mishnahText } = await import("./mishnah-local");
  const book = tractate(m[1]);
  const chapter = book && mishnahText(book)[Number(m[2]) - 1];
  if (!chapter) return null;
  if (!m[3]) return chapter;
  const a = Number(m[3]);
  return m[4] ? chapter.slice(a - 1, Number(m[4])) : (chapter[a - 1] ?? null);
}

/** מחליף את העברית בנוסח הפתוח. משנה שאין לה עותק — לא מוצגת כלל */
export async function withOpenHebrew(urlRef: string, raw: RawText): Promise<RawText> {
  if (!/^(Mishnah[ _]|Pirkei[ _]Avot)/.test(urlRef)) return raw;
  const he = await openMishnah(urlRef);
  return { ...raw, he: (he ?? []) as RawText["he"] };
}
