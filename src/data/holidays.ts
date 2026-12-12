// מקורות מרכזיים לכל חג/מועד — מראי מקום בספרייה (תנ״ך, משנה, בבלי). עריכתי; כל מראה מקום נבדק ב-selftest מול הקטלוג.

export interface HolidaySource {
  label: string;
  /** כתובת לימוד באתר, למשל "Exodus.12" או "Shabbat.21b" */
  ref: string;
}

export interface Holiday {
  id: string;
  he: string;
  /** כתיבים לזיהוי (אחרי נרמול: בלי ניקוד וגרשיים) */
  names: string[];
  sources: HolidaySource[];
}

export const HOLIDAYS: Holiday[] = [
  {
    id: "pesach",
    he: "פסח",
    names: ["פסח", "חג הפסח", "ליל הסדר", "חג המצות"],
    sources: [
      { label: "מגילת שיר השירים (נקראת בשבת חול המועד)", ref: "Song_of_Songs.1" },
      { label: "קרבן פסח ויציאת מצרים", ref: "Exodus.12" },
      { label: "פרשת המועדות", ref: "Leviticus.23" },
      { label: "משנה — ערבי פסחים (סדר הלילה)", ref: "Mishnah_Pesachim.10" },
      { label: "בבלי — \"מתחיל בגנות ומסיים בשבח\"", ref: "Pesachim.116a" },
      { label: "משנה — בדיקת חמץ", ref: "Mishnah_Pesachim.1" },
    ],
  },
  {
    id: "shavuot",
    he: "שבועות",
    names: ["שבועות", "חג השבועות", "מתן תורה"],
    sources: [
      { label: "מעמד הר סיני", ref: "Exodus.19" },
      { label: "עשרת הדברות", ref: "Exodus.20" },
      { label: "ספירת העומר וחג השבועות", ref: "Leviticus.23" },
      { label: "מגילת רות", ref: "Ruth.1" },
    ],
  },
  {
    id: "rosh-hashana",
    he: "ראש השנה",
    names: ["ראש השנה", "ראש השנה לשנים", "יום תרועה"],
    sources: [
      { label: "יום תרועה", ref: "Numbers.29" },
      { label: "זכרון תרועה", ref: "Leviticus.23" },
      { label: "משנה — ארבעה ראשי שנים", ref: "Mishnah_Rosh_Hashanah.1" },
      { label: "בבלי — \"בארבעה פרקים העולם נידון\"", ref: "Rosh_Hashanah.16a" },
      { label: "משנה — סדר התקיעות", ref: "Mishnah_Rosh_Hashanah.4" },
    ],
  },
  {
    id: "yom-kippur",
    he: "יום הכיפורים",
    names: ["יום כיפור", "יום הכיפורים", "יום כפור", "כיפור"],
    sources: [
      { label: "עבודת יום הכיפורים", ref: "Leviticus.16" },
      { label: "משנה — עינויי יום הכיפורים ותשובה", ref: "Mishnah_Yoma.8" },
      { label: "בבלי — \"עבירות שבין אדם לחברו\"", ref: "Yoma.85b" },
      { label: "ספר יונה", ref: "Jonah.1" },
    ],
  },
  {
    id: "sukkot",
    he: "סוכות",
    names: ["סוכות", "חג הסוכות", "סוכה", "ארבעת המינים", "לולב"],
    sources: [
      { label: "מגילת קהלת (נקראת בשבת חול המועד)", ref: "Ecclesiastes.1" },
      { label: "\"בסוכות תשבו שבעת ימים\"", ref: "Leviticus.23" },
      { label: "משנה — הלכות סוכה", ref: "Mishnah_Sukkah.1" },
      { label: "משנה — לולב הגזול", ref: "Mishnah_Sukkah.3" },
      { label: "בבלי — תחילת מסכת סוכה", ref: "Sukkah.2a" },
    ],
  },
  {
    id: "simchat-torah",
    he: "שמיני עצרת ושמחת תורה",
    names: ["שמחת תורה", "שמיני עצרת"],
    sources: [
      { label: "\"וזאת הברכה\" — סיום התורה", ref: "Deuteronomy.33" },
      { label: "\"בראשית\" — מתחילים מחדש", ref: "Genesis.1" },
      { label: "שמיני עצרת", ref: "Numbers.29" },
    ],
  },
  {
    id: "chanukah",
    he: "חנוכה",
    names: ["חנוכה", "נר חנוכה", "נרות חנוכה"],
    sources: [
      { label: "בבלי — \"מאי חנוכה\"", ref: "Shabbat.21b" },
      { label: "בבלי — נר חנוכה והמהדרין", ref: "Shabbat.21a" },
      { label: "חנוכת המשכן (קריאת התורה)", ref: "Numbers.7" },
    ],
  },
  {
    id: "purim",
    he: "פורים",
    names: ["פורים", "מגילת אסתר", "מגילה"],
    sources: [
      { label: "מגילת אסתר", ref: "Esther.1" },
      { label: "\"ימי משתה ושמחה\"", ref: "Esther.9" },
      { label: "משנה — מגילה נקראת", ref: "Mishnah_Megillah.1" },
      { label: "בבלי — \"חייב איניש לבסומי\"", ref: "Megillah.7b" },
    ],
  },
  {
    id: "tisha-beav",
    he: "תשעה באב",
    names: ["תשעה באב", "ט באב", "חורבן הבית"],
    sources: [
      { label: "מגילת איכה", ref: "Lamentations.1" },
      { label: "משנה — \"חמישה דברים אירעו את אבותינו\"", ref: "Mishnah_Taanit.4" },
      { label: "בבלי — קמצא ובר קמצא", ref: "Gittin.55b" },
    ],
  },
  {
    id: "tu-bishvat",
    he: "ט״ו בשבט",
    names: ["טו בשבט", "ראש השנה לאילן"],
    sources: [
      { label: "משנה — ארבעה ראשי שנים", ref: "Mishnah_Rosh_Hashanah.1" },
      { label: "\"כי האדם עץ השדה\"", ref: "Deuteronomy.20" },
    ],
  },
];

const norm = (s: string) =>
  s
    .replace(/[֑-ׇ]/g, "")
    .replace(/["״'׳]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** חג שהשאלה עוסקת בו — שם החג כמילים שלמות (עם ה/ב/ל/ו אופציונליות) */
export function findHoliday(text: string): Holiday | null {
  const t = ` ${norm(text)} `;
  let best: Holiday | null = null;
  let bestLen = 0;
  for (const h of HOLIDAYS)
    for (const n of h.names.map(norm)) {
      if (n.length > bestLen && new RegExp(` [והבל]?${n} `).test(t)) {
        best = h;
        bestLen = n.length;
      }
    }
  return best;
}

/** תאריכי החגים בלוח העברי (שמות החודשים כפי ש-Intl מחזיר באנגלית) */
const DATES: Record<string, { month: string[]; from: number; to: number }> = {
  "rosh-hashana": { month: ["Tishri"], from: 1, to: 2 },
  "yom-kippur": { month: ["Tishri"], from: 10, to: 10 },
  sukkot: { month: ["Tishri"], from: 15, to: 21 },
  "simchat-torah": { month: ["Tishri"], from: 22, to: 22 },
  "tu-bishvat": { month: ["Shevat"], from: 15, to: 15 },
  // בשנה מעוברת פורים באדר ב׳
  purim: { month: ["Adar", "Adar II"], from: 14, to: 14 },
  pesach: { month: ["Nisan"], from: 15, to: 21 },
  shavuot: { month: ["Sivan"], from: 6, to: 6 },
  "tisha-beav": { month: ["Av"], from: 9, to: 9 },
};

/** "היום השני" — מספר סודר לימי חג (עד 8) */
export const ORDINAL_DAY = ["", "הראשון", "השני", "השלישי", "הרביעי", "החמישי", "השישי", "השביעי", "השמיני"];

export const HOLIDAY_ICONS: Record<string, string> = {
  pesach: "🍷", shavuot: "🌾", "rosh-hashana": "🍯", "yom-kippur": "🕊️", sukkot: "🌿", "simchat-torah": "📜", chanukah: "🕎", purim: "🎭", "tisha-beav": "🕯️", "tu-bishvat": "🌳",
};

type Parts = { day: number; monthEn: string } | null;

/**
 * החג שחל ביום הנתון (לוח ארץ ישראל), ובחנוכה — גם מספר היום (1–8).
 * `partsOf` מוזרק (hebrewDateParts) כדי שהפונקציה תישאר טהורה ונבדקת.
 */
export function holidayOn(d: Date, partsOf: (d: Date) => Parts): { holiday: Holiday; day?: number } | null {
  const p = partsOf(d);
  if (!p) return null;
  for (const [id, r] of Object.entries(DATES)) {
    if (r.month.includes(p.monthEn) && p.day >= r.from && p.day <= r.to) {
      const h = HOLIDAYS.find((x) => x.id === id);
      if (h) return { holiday: h, day: r.to > r.from ? p.day - r.from + 1 : undefined };
    }
  }
  // חנוכה: שמונה ימים מכ״ה בכסלו (נמשך לטבת)
  for (let k = 0; k < 8; k++) {
    const q = partsOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() - k));
    if (q?.monthEn === "Kislev" && q.day === 25) return { holiday: HOLIDAYS.find((x) => x.id === "chanukah")!, day: k + 1 };
  }
  return null;
}

/** החג הקרוב בתוך `days` ימים (כולל היום) */
export function nextHoliday(from: Date, partsOf: (d: Date) => Parts, days = 14): { holiday: Holiday; inDays: number; day?: number } | null {
  for (let i = 0; i <= days; i++) {
    const h = holidayOn(new Date(from.getFullYear(), from.getMonth(), from.getDate() + i), partsOf);
    if (h) return { ...h, inDays: i };
  }
  return null;
}
