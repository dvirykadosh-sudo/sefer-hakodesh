import { hebrewDateParts, omerDay } from "./lashon";
import { dayTimes, type City } from "./zmanim";

/** מה מיוחד ביום, לצורך הסימונים בסידור. הלכה למעשה: בספק שואלים רב */
export type Cond =
  | "ten" | "summer" | "winter" | "dewSummer" | "dewWinter" | "rc" | "rcOrChm" | "chmPesach" | "chmSukkot" | "pesach" | "shavuot" | "sukkot"
  | "chanukah" | "purim" | "chanukahOrPurim" | "fast" | "gedalya" | "tevet" | "esther" | "tammuz" | "estherOrPurim" | "gedalyaOrTevet"
  | "noTachanun" | "shabbat" | "d0" | "d1" | "d2" | "d3" | "d4" | "d5";

export interface SiddurDay {
  text: string;
  day: number;
  month: string;
  weekday: number;
  omer: number | null;
  flags: Set<Cond>;
  notices: string[];
}

const shift = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
const isLeap = (y: number) => (7 * y + 1) % 19 < 7;

/** התאריך האזרחי שהיום ההלכתי הנוכחי נושא: אחרי צאת הכוכבים כבר עברנו ליום הבא */
export function halachicDate(now: Date, city: City): { date: Date; night: boolean } {
  const local = new Date(now.toLocaleString("en-US", { timeZone: city.tz }));
  const d = new Date(local.getFullYear(), local.getMonth(), local.getDate(), 12);
  const t = dayTimes(d, city);
  const night = !!t.tzeit && now >= t.tzeit;
  return { date: night ? shift(d, 1) : d, night: night || (!!t.alot && now < t.alot) };
}

/** date: היום האזרחי שבו רובו של היום העברי */
export function siddurDay(date: Date, israel = true): SiddurDay | null {
  const h = hebrewDateParts(date);
  if (!h) return null;
  const { day: d, monthEn: m, year } = h;
  const wd = date.getDay();
  const f = new Set<Cond>();
  const notices: string[] = [];
  const is = (mm: string, a: number, b = a) => m === mm && d >= a && d <= b;
  const adar = m === "Adar II" || (m === "Adar" && !isLeap(year));
  const extra = israel ? 0 : 1;

  if (is("Tishri", 1, 10)) f.add("ten");
  // גשם: ממוסף של שמיני עצרת עד מוסף של יום טוב ראשון של פסח
  const winter = (m === "Tishri" && d >= 22) || ["Heshvan", "Kislev", "Tevet", "Shevat", "Adar", "Adar I", "Adar II"].includes(m) || is("Nisan", 1, 14);
  f.add(winter ? "winter" : "summer");
  // ברכת השנים: בארץ מז׳ במרחשוון; בחו״ל משישים יום אחרי התקופה (4–5 בדצמבר)
  let rain = winter && m !== "Tishri" && !(m === "Heshvan" && d < 7);
  if (!israel && rain && !is("Nisan", 1, 14)) {
    const y = date.getMonth() >= 8 ? date.getFullYear() : date.getFullYear() - 1;
    rain = date >= new Date(y, 11, (y + 1) % 4 === 0 ? 6 : 5);
  }
  f.add(rain ? "dewWinter" : "dewSummer");
  const rc = (d === 1 && m !== "Tishri") || d === 30;
  if (rc) f.add("rc");
  const chP = is("Nisan", 16 + extra, 20);
  const chS = is("Tishri", 16 + extra, 21);
  if (chP) f.add("chmPesach");
  if (chS) f.add("chmSukkot");
  if (rc || chP || chS) f.add("rcOrChm");
  if (is("Nisan", 15, 21 + extra)) f.add("pesach");
  if (is("Sivan", 6, 6 + extra)) f.add("shavuot");
  if (is("Tishri", 15, 21)) f.add("sukkot");
  // חנוכה: שמונה ימים מכ״ה בכסלו (כסלו חסר או מלא)
  let chan = 0;
  for (let k = 0; k < 8; k++) {
    const p = hebrewDateParts(shift(date, -k));
    if (p?.monthEn === "Kislev" && p.day === 25) chan = k + 1;
  }
  if (chan) f.add("chanukah");
  if (adar && (d === 14 || d === 15)) f.add("purim");
  if (f.has("chanukah") || f.has("purim")) f.add("chanukahOrPurim");
  // צומות, כולל דחייה משבת
  if ((is("Tishri", 3) && wd !== 6) || (is("Tishri", 4) && wd === 0)) f.add("gedalya");
  if (is("Tevet", 10)) f.add("tevet");
  if (adar && ((d === 13 && wd !== 6) || (d === 11 && wd === 4))) f.add("esther");
  if ((is("Tamuz", 17) && wd !== 6) || (is("Tamuz", 18) && wd === 0)) f.add("tammuz");
  const av9 = (is("Av", 9) && wd !== 6) || (is("Av", 10) && wd === 0);
  if (f.has("gedalya") || f.has("tevet") || f.has("esther") || f.has("tammuz") || av9) f.add("fast");
  if (f.has("esther") || f.has("purim")) f.add("estherOrPurim");
  if (f.has("gedalya") || f.has("tevet")) f.add("gedalyaOrTevet");
  if (wd === 6) f.add("shabbat");
  else f.add(`d${wd}` as Cond);

  const noTach = rc || !!chan || m === "Nisan" || is("Iyar", 14) || is("Iyar", 18) || is("Sivan", 1, 12) || av9 || is("Av", 15) || is("Elul", 29) || is("Tishri", 9, 30) || is("Shevat", 15) || ((m === "Adar" || m === "Adar I" || m === "Adar II") && (d === 14 || d === 15));
  if (noTach && wd !== 6) f.add("noTachanun");

  const omer = omerDay(date);
  if (f.has("ten")) notices.push("עשרת ימי תשובה: זכרנו לחיים, המלך הקדוש, המלך המשפט, וכתוב לחיים, ובספר חיים.");
  if (rc) notices.push("ראש חודש: יעלה ויבוא בתפילה ובברכת המזון, הלל ומוסף.");
  if (chP || chS) notices.push("חול המועד: יעלה ויבוא, הלל ומוסף.");
  if (chan) notices.push(`חנוכה, היום ה${["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שביעי", "שמיני"][chan - 1]}: על הנסים והלל.`);
  if (adar && d === 14) notices.push("פורים: על הנסים, קריאת המגילה, משלוח מנות ומתנות לאביונים.");
  if (adar && d === 15) notices.push("שושן פורים: בירושלים אומרים היום על הנסים.");
  if (f.has("fast")) notices.push(`${f.has("gedalya") ? "צום גדליה" : f.has("tevet") ? "עשרה בטבת" : f.has("esther") ? "תענית אסתר" : f.has("tammuz") ? "שבעה עשר בתמוז" : "תשעה באב"}: עננו.`);
  notices.push(winter ? "משיב הרוח ומוריד הגשם." : "מוריד הטל.");
  if (wd !== 6) notices.push(rain ? "בברכת השנים: ברך עלינו." : "בברכת השנים: ברכנו.");
  if (noTach && wd !== 6) notices.push("היום אין אומרים תחנון, לפי רוב המנהגים.");
  // ברכת הלבנה: מז׳ בחודש עד ט״ו
  if (d >= 7 && d <= 14 && m !== "Av") notices.push("אפשר לברך הלילה ברכת הלבנה.");
  if (m === "Av" && d >= 10 && d <= 14) notices.push("אפשר לברך הלילה ברכת הלבנה.");
  return { text: h.text, day: d, month: m, weekday: wd, omer, flags: f, notices };
}

/** הוראה בסידור ("בעשרת ימי תשובה אומרים:") ← התנאי שלה */
export function condOf(label: string): Cond | null {
  const s = label.replace(/["״'׳]/g, "");
  if (/עשרת ימי תשובה|שבת תשובה/.test(s)) return "ten";
  if (/^בקיץ/.test(s)) return "summer";
  if (/^בחורף/.test(s)) return "winter";
  const day = /^מזמור ליום (ראשון|שני|שלישי|רביעי|חמישי|ששי)/.exec(s);
  if (day) return `d${["ראשון", "שני", "שלישי", "רביעי", "חמישי", "ששי"].indexOf(day[1])}` as Cond;
  if (/צום גדליה ובעשרה בטבת/.test(s)) return "gedalyaOrTevet";
  if (/תענית אסתר ובפורים/.test(s)) return "estherOrPurim";
  if (/^בשבעה עשר בתמוז/.test(s)) return "tammuz";
  if (/חנוכה ופורים/.test(s)) return "chanukahOrPurim";
  if (/^בחנוכה/.test(s)) return "chanukah";
  if (/^בפורים/.test(s)) return "purim";
  if (/^בראש חו?דש ובחול המועד/.test(s)) return "rcOrChm";
  if (/^בראש חו?דש/.test(s)) return "rc";
  if (/^בחוהמ פסח/.test(s)) return "chmPesach";
  if (/^בחוהמ סוכות/.test(s)) return "chmSukkot";
  if (/^בפסח:?$/.test(s)) return "pesach";
  if (/^בשבועות:?$/.test(s)) return "shavuot";
  if (/^בסוכות:?$/.test(s)) return "sukkot";
  if (/^בתענית ציבור|^בתענית אומר היחיד/.test(s)) return "fast";
  if (/^בימים שאין בהם תחנון/.test(s)) return "noTachanun";
  return null;
}

/** התפילה שזמנה עכשיו */
export function serviceNow(now: Date, city: City): { id: string; until: Date | null; label: string } {
  const local = new Date(now.toLocaleString("en-US", { timeZone: city.tz }));
  const d = new Date(local.getFullYear(), local.getMonth(), local.getDate(), 12);
  const t = dayTimes(d, city);
  const wd = d.getDay();
  const shabbat = wd === 6;
  const before = (x: Date | null) => !!x && now < x;
  if (before(t.alot)) return { id: "bedtime-shema", until: t.alot, label: "עלות השחר" };
  if (before(t.chatzot)) {
    const early = before(t.tefila);
    return { id: shabbat ? "shabbat-shacharit" : "weekday-shacharit", until: early ? t.tefila : t.chatzot, label: early ? "סוף זמן תפילה" : "חצות היום" };
  }
  if (before(t.sunset)) return { id: shabbat ? "shabbat-mincha" : "weekday-mincha", until: t.sunset, label: "שקיעה" };
  if (wd === 5) return { id: "shabbat-arvit", until: null, label: "" };
  if (shabbat && before(t.tzeit)) return { id: "third-meal", until: t.tzeit, label: "צאת הכוכבים" };
  return { id: shabbat && local.getHours() < 22 ? "havdalah" : "weekday-arvit", until: null, label: "" };
}
