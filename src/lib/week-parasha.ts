import "server-only";
import { getWeekReading, type WeekReading } from "./sefaria";
import { getIndex } from "./sifrei";

/** כל הפרשות שהשם העברי מזכיר, לפי הסדר (״ויקהל־פקודי״ הן שתיים) */
export function parashotNamed(heName: string) {
  const he = heName.replace(/[־-]/g, " ");
  return (getIndex()?.sections[0]?.books ?? []).flatMap((b) =>
    (b.parashot ?? []).filter((p) => new RegExp(`(^|[^א-ת])${p.he.replace(/[-־ ]/g, ".")}([^א-ת]|$)`).test(he)).map((p) => ({ code: b.code, he: b.he, en: b.en, p })),
  );
}

/** הקריאה של השבת הקרובה בארץ ישראל, מתוך הלוח של Sefaria. בלי רשת, או בשבת של חג, הרשימה ריקה */
export async function weekReading(): Promise<{ list: ReturnType<typeof parashotNamed>; haftarah: WeekReading["haftarah"] }> {
  try {
    const d = await Promise.race([getWeekReading(), new Promise<null>((r) => setTimeout(() => r(null), 2500))]);
    if (d) return { list: parashotNamed(d.parasha), haftarah: d.haftarah };
  } catch {
    /* אין רשת */
  }
  return { list: [], haftarah: null };
}

export const weekParasha = async () => (await weekReading()).list[0] ?? null;
