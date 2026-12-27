import "server-only";
import { getWeekReading, type WeekReading } from "./sefaria";
import { getIndex } from "./sifrei";
import { parashaOf, plus, utc } from "./hebrew-year";

/** כל הפרשות שהשם העברי מזכיר, לפי הסדר (״ויקהל־פקודי״ הן שתיים) */
export function parashotNamed(heName: string) {
  const he = heName.replace(/[־-]/g, " ");
  return (getIndex()?.sections[0]?.books ?? []).flatMap((b) =>
    (b.parashot ?? []).filter((p) => new RegExp(`(^|[^א-ת])${p.he.replace(/[-־ ]/g, ".")}([^א-ת]|$)`).test(he)).map((p) => ({ code: b.code, he: b.he, en: b.en, p })),
  );
}

/** פרשת השבת הקרובה מתוך הלוח שבאתר, בלי רשת. בשבת של חג הרשימה ריקה */
export function localParashot(now = new Date()): ReturnType<typeof parashotNamed> {
  const d = utc(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem" }).format(now)), all = (getIndex()?.sections[0]?.books ?? []).flatMap((b) => (b.parashot ?? []).map((p) => ({ code: b.code, he: b.he, en: b.en, p })));
  return parashaOf(plus(d, 6 - d.getUTCDay())).map((n) => all[n - 1]).filter(Boolean);
}

/** הקריאה של השבת הקרובה בארץ ישראל, מתוך הלוח של Sefaria. בלי רשת: הפרשה מהלוח שבאתר, בלי ההפטרה */
export async function weekReading(): Promise<{ list: ReturnType<typeof parashotNamed>; haftarah: WeekReading["haftarah"] }> {
  try {
    const d = await Promise.race([getWeekReading(), new Promise<null>((r) => setTimeout(() => r(null), 2500))]);
    if (d) return { list: parashotNamed(d.parasha), haftarah: d.haftarah };
  } catch {
    /* אין רשת */
  }
  return { list: localParashot(), haftarah: null };
}

export const weekParasha = async () => localParashot()[0] ?? null;
