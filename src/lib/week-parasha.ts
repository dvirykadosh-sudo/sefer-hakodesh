import "server-only";
import { getDailyLearning } from "./sefaria";
import { getIndex } from "./sifrei";

/** פרשת השבוע מתוך הלוח של Sefaria, אם יש לה דף בספרים. בלי רשת מוחזר null והדף מוצג בלעדיה */
export async function weekParasha() {
  try {
    const d = await Promise.race([getDailyLearning(), new Promise<null>((r) => setTimeout(() => r(null), 2500))]);
    const he = (d?.items.find((i) => i.titleEn === "Parashat Hashavua")?.displayHe ?? "").replace(/[־-]/g, " ");
    for (const b of getIndex()?.sections[0]?.books ?? [])
      for (const p of b.parashot ?? [])
        if (new RegExp(`(^|[^א-ת])${p.he.replace(/[-־ ]/g, ".")}([^א-ת]|$)`).test(he)) return { code: b.code, he: b.he, p };
  } catch {
    /* אין רשת */
  }
  return null;
}
