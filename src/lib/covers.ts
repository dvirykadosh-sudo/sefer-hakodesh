import data from "@/data/covers.json";
import seders from "@/data/seder-covers.json";

const COVERS = data as unknown as Record<string, [code: string, color: string]>;

/** הכריכה שציירנו לספר (39 ספרי התנ״ך), לפי שם הספר ב-Sefaria. למשנה ולבבלי: sederCover */
export function coverOf(en: string): { code: string; color: string; large: string; small: string } | null {
  const c = COVERS[en.replace(/_/g, " ")];
  return c ? { code: c[0], color: c[1], large: `/covers/book-${c[0]}.webp`, small: `/covers/book-${c[0]}-s.webp` } : null;
}

const SEDERS = seders as unknown as Record<string, [code: string, color: string, title: string, sub: string]>;

/** ציור משותף למסכתות, למדרשים ולספרי ההלכה, לפי הסדר, הקבוצה או התחום: כריכה בלי שם, והשם נכתב עליה באתר. null אם אין */
export function sederCover(en: string | undefined, corpus: string, group = ""): { color: string; large: string; small: string } | null {
  // בתלמודים ובתוספתא הציור לפי התחום, כי גם אצלם הקבוצה היא "סדר זרעים"
  const c = SEDERS[corpus] ?? SEDERS[(en ?? "").replace(/, Part \d$/, "")] ?? SEDERS[group] ?? SEDERS[group.split(" — ")[0]];
  return c ? { color: c[1], large: `/covers/${c[0]}-b.webp`, small: `/covers/${c[0]}-b-s.webp` } : null;
}

/** מה כתוב על הכריכה: שם קצר בעיגול, ובפס התחתון התחום והשם המלא */
export function coverText(he: string, corpus: string, group = ""): { ring: string; top: string; name: string } {
  const short = he === "סידור עדות המזרח" ? "סידור" : he.replace(/^(תוספתא|תנחומא|רמב״ם הלכות|רמב״ם|שולחן ערוך|מכילתא מסכתא|עין יעקב|ספר המצוות|ספר חרדים|תניא|טור|שמירת הלשון|חובות הלבבות) /, "");
  const top = { MISHNAH: "משנה", BAVLI: "תלמוד בבלי", YERUSHALMI: "תלמוד ירושלמי", TOSEFTA: "תוספתא" }[corpus] ?? group.split(" — ").at(-1)!;
  const tractate = ["MISHNAH", "BAVLI", "YERUSHALMI", "TOSEFTA"].includes(corpus) && !he.startsWith("פרקי");
  return { ring: short, top, name: tractate ? `מסכת ${short}` : he.replace(/^רמב״ם /, "") };
}

/** צבע השדרה לפי קוד הספר, מתוך הציור */
const COLOR = new Map(Object.values(COVERS));
export const coverColor = (code: string): string | undefined => COLOR.get(code);

/** הגרסה הקטנה של כריכה (ספר או פרשה) */
export const smallCover = (src: string): string => src.replace(/(-s)?\.webp$/, "-s.webp");
