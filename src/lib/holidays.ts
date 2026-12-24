import { hdate, isLeap, isoOf, plus, roshHashana, utc } from "./hebrew-year";

/** תאריך, מקורות, קישורים והכנות לכל חג. הסיפור והמאמר ב-holidays.json */
interface Info { m: string; d: number; src: string[]; links: [string, string][]; prep: string[] }
export const HOLIDAY_INFO: Record<string, Info> = {
  "rosh-hashana": { m: "Tish", d: 1, src: ["Leviticus.23.24", "Mishnah_Rosh_Hashanah.1.2"], links: [["/machzor/rosh-hashana", "מחזור לראש השנה"], ["/machzor/selichot", "סליחות"]], prep: ["מבקשים סליחה ממי שפגענו בו.", "מכינים את הסימנים לליל החג לפי מנהג הבית.", "בודקים היכן ומתי שומעים שופר."] },
  "yom-kippur": { m: "Tish", d: 10, src: ["Leviticus.16.30", "Mishnah_Yoma.8.9"], links: [["/machzor/yom-kippur", "מחזור ליום הכיפורים"], ["/machzor/selichot", "סליחות"]], prep: ["משלימים עם מי שרבנו איתו.", "אוכלים ושותים היטב בערב הצום.", "חולה, הרה או מי שחושש לבריאותו שואל רופא ורב לפני הצום."] },
  sukkot: { m: "Tish", d: 15, src: ["Leviticus.23.42", "Mishnah_Sukkah.1.1"], links: [["/machzor/shalosh-regalim", "מחזור לשלוש רגלים"]], prep: ["בונים סוכה ובודקים שהסכך כשר.", "קונים ארבעה מינים אצל מוכר שיש לו השגחה.", "מזמינים אורחים לסוכה."] },
  "simchat-torah": { m: "Tish", d: 22, src: ["Leviticus.23.36", "Deuteronomy.34.1"], links: [["/machzor/shalosh-regalim", "מחזור לשלוש רגלים"]], prep: ["קוראים את פרשת וזאת הברכה.", "בוחרים מה נלמד בשנה החדשה.", "מתחילים שוב מבראשית."] },
  chanukah: { m: "Kis", d: 25, src: ["Shabbat.21b"], links: [["/siddur/hanukkah", "הדלקת נרות בסידור"], ["/machzor/moadim", "מחזור למועדים"]], prep: ["מכינים חנוכייה, שמן ופתילות לכל הלילות: שלושים ושישה נרות, ושמש לכל לילה.", "קובעים שעה שכל הבית נמצא.", "מניחים את החנוכייה במקום בטוח, רחוק מווילון ומילדים קטנים."] },
  "tu-bishvat": { m: "Shevat", d: 15, src: ["Mishnah_Rosh_Hashanah.1.1", "Deuteronomy.8.8"], links: [["/gates/blessings", "ברכות על פירות"]], prep: ["קונים פירות משבעת המינים.", "בודקים פירות יבשים מחרקים.", "לומדים את סדר הברכות."] },
  purim: { m: "Adar", d: 14, src: ["Esther.9.22", "Mishnah_Megillah.1.1"], links: [["/siddur/purim", "פורים בסידור"], ["/study/Esther.1", "מגילת אסתר"]], prep: ["בודקים היכן ומתי קוראים את המגילה, בלילה וביום.", "מכינים מתנות לשני עניים לפחות.", "שולחים שני מיני מאכל לחבר אחד לפחות."] },
  pesach: { m: "Nis", d: 15, src: ["Exodus.12.17", "Mishnah_Pesachim.10.5"], links: [["/gates/seder", "סימני ליל הסדר"], ["/texts/haggadah", "הגדה של פסח"], ["/machzor/shalosh-regalim", "מחזור לשלוש רגלים"]], prep: ["מנקים את הבית מחמץ, ומוכרים את מה שנשאר דרך הרב.", "מכינים מצות, מרור, יין וקערת הסדר.", "מחלקים תפקידים בסדר, כדי שגם הילדים יספרו."] },
  "lag-baomer": { m: "Iyar", d: 18, src: ["Yevamot.62b", "Leviticus.23.15"], links: [["/siddur/counting-of-the-omer", "ספירת העומר בסידור"]], prep: ["ממשיכים לספור את העומר גם בלילה הזה.", "מדליקים אש רק במקום מותר ובהשגחת מבוגר.", "מקבלים מעשה אחד של כבוד לחבר."] },
  shavuot: { m: "Sivan", d: 6, src: ["Leviticus.23.21", "Exodus.19.2"], links: [["/study/Ruth.1", "מגילת רות"], ["/machzor/shalosh-regalim", "מחזור לשלוש רגלים"]], prep: ["בוחרים נושא ללימוד בלילה.", "מכינים דף מקורות קצר לכל גיל.", "קוראים את מגילת רות."] },
  "tisha-beav": { m: "Av", d: 9, src: ["Mishnah_Taanit.4.6", "Lamentations.1.1"], links: [["/machzor/tisha-beav", "סדר תשעה באב"], ["/study/Lamentations.1", "מגילת איכה"]], prep: ["חולה או מי שחושש לבריאותו שואל רופא ורב לפני הצום.", "לומדים על החורבן ועל מה שגרם לו.", "עושים מעשה אחד של אהבת חינם."] },
};

/** החג הבא מהתאריך הזה והלאה, בארץ ישראל. תשעה באב שחל בשבת נדחה ליום ראשון */
export function nextHoliday(id: string, fromIso: string): Date {
  const { m, d } = HOLIDAY_INFO[id], from = utc(fromIso), y = hdate(from).y;
  for (const year of [y, y + 1]) {
    const month = m === "Adar" ? (isLeap(year) ? "Adar II" : "Adar") : m;
    const start = roshHashana(year);
    for (let i = 0; i < 385; i++) {
      const h = hdate(plus(start, i));
      if (h.d !== d || !(m === "Adar" || m === "Av" ? h.m === month : h.m.startsWith(month))) continue;
      let day = plus(start, i);
      if (id === "tisha-beav" && day.getUTCDay() === 6) day = plus(day, 1);
      if (day >= from) return day;
      break;
    }
  }
  throw new Error(`no date: ${id}`);
}
export const daysTo = (day: Date, fromIso: string) => Math.round((utc(isoOf(day)).getTime() - utc(fromIso).getTime()) / 86_400_000);
export const inDays = (n: number) => (n === 0 ? "היום" : n === 1 ? "מחר" : n === 2 ? "בעוד יומיים" : `בעוד ${n} ימים`);
