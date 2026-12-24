import DATA from "@/data/mitzvot.json";
/** מניין המצוות של הרמב״ם מהקדמת משנה תורה. p עשה, n לא תעשה. הפסוק אותר מתוך הציטוט ונבדק מול נוסח המסורה; בלי פסוק: אין ציטוט במניין */
export interface Mitzva { k: "p" | "n"; n: number; t: string; b?: string; c?: number; v?: number }
export const MITZVOT: Mitzva[] = (DATA as (string | number)[][]).map(([k, n, t, b, c, v]) => ({ k, n, t, b, c, v }) as Mitzva);
/** מצווה ליום: בלי ענייני עריות, טומאה ועונשים, כי הדף פתוח גם לילדים. ברשימה המלאה הכול מופיע */
const NOT_DAILY = /ערו|בעיל|לבעול|לבוא|זכר עם|זבה?( |$)|נידה|נדה|יולדת|שכבת|זונה|קדשה|משכב|אשת|סריס|לסרס|סקיל|חנק|לחנוק|שריפ|לשרוף|להרוג|הריג|תלוי|להלקות|יבמ|סוטה|שפחה|אנס|מפתה|ממזר|לקרוב/;
const DAILY = MITZVOT.filter((m) => !NOT_DAILY.test(m.t));
export const mitzvaOfDay = (iso: string) => DAILY[Math.floor(Date.parse(`${iso}T12:00:00Z`) / 86_400_000) % DAILY.length];
export const kindHe = (m: Mitzva) => (m.k === "p" ? "עשה" : "לא תעשה");
