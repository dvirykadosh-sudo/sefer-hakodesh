// סיווג מפרשים לפי תקופה, וסדר תצוגה קבוע (רש״י ותוספות תחילה).

export type Era = "RISHONIM" | "ACHARONIM" | "TARGUM" | "GEONIM" | "TANNAIM_AMORAIM" | "OTHER";

export const ERA_LABELS: Record<Era, string> = {
  RISHONIM: "ראשונים",
  ACHARONIM: "אחרונים",
  TARGUM: "תרגומים",
  GEONIM: "גאונים",
  TANNAIM_AMORAIM: "תנאים ואמוראים",
  OTHER: "אחרים",
};

interface Known {
  era: Era;
  he: string;
  order: number;
}

/** מפתח: collectiveTitle.en של Sefaria */
const KNOWN: Record<string, Known> = {
  Rashi: { era: "RISHONIM", he: "רש״י", order: 1 },
  Tosafot: { era: "RISHONIM", he: "תוספות", order: 2 },
  Onkelos: { era: "TARGUM", he: "אונקלוס", order: 3 },
  "Targum Onkelos": { era: "TARGUM", he: "תרגום אונקלוס", order: 3 },
  "Targum Jonathan": { era: "TARGUM", he: "תרגום יונתן", order: 4 },
  "Targum Jonathan on Torah": { era: "TARGUM", he: "תרגום יונתן", order: 4 },
  "Chiddushei Ramban": { era: "RISHONIM", he: "חידושי הרמב״ן", order: 6 },
  "Shita Mekubetzet": { era: "ACHARONIM", he: "שיטה מקובצת", order: 39 },
  "Penei Yehoshua": { era: "ACHARONIM", he: "פני יהושע", order: 45 },
  "Maharam Schiff": { era: "ACHARONIM", he: "מהר״ם שיף", order: 44 },
  "Magen Avot": { era: "RISHONIM", he: "מגן אבות", order: 28 },
  "Sirilio": { era: "RISHONIM", he: "ר׳ שלמה סיריליאו", order: 29 },
  "Kehati": { era: "ACHARONIM", he: "קהתי", order: 81 },
  "Targum Jerusalem": { era: "TARGUM", he: "תרגום ירושלמי", order: 5 },
  "Aramaic Targum": { era: "TARGUM", he: "תרגום", order: 5 },
  Ramban: { era: "RISHONIM", he: "רמב״ן", order: 6 },
  "Ibn Ezra": { era: "RISHONIM", he: "אבן עזרא", order: 7 },
  Rashbam: { era: "RISHONIM", he: "רשב״ם", order: 8 },
  Radak: { era: "RISHONIM", he: "רד״ק", order: 9 },
  Rashba: { era: "RISHONIM", he: "רשב״א", order: 10 },
  Ritva: { era: "RISHONIM", he: "ריטב״א", order: 11 },
  Ran: { era: "RISHONIM", he: "ר״ן", order: 12 },
  Rosh: { era: "RISHONIM", he: "רא״ש", order: 13 },
  Rif: { era: "RISHONIM", he: "רי״ף", order: 14 },
  Rambam: { era: "RISHONIM", he: "רמב״ם", order: 15 },
  "Rambam on Mishnah": { era: "RISHONIM", he: "רמב״ם", order: 15 },
  Meiri: { era: "RISHONIM", he: "מאירי", order: 16 },
  "Rabbeinu Chananel": { era: "RISHONIM", he: "רבנו חננאל", order: 17 },
  "Tosafot Rid": { era: "RISHONIM", he: "תוספות רי״ד", order: 18 },
  "Tosafot HaRosh": { era: "RISHONIM", he: "תוספות הרא״ש", order: 19 },
  "Rabbeinu Yonah": { era: "RISHONIM", he: "רבנו יונה", order: 20 },
  Sforno: { era: "RISHONIM", he: "ספורנו", order: 21 },
  Chizkuni: { era: "RISHONIM", he: "חזקוני", order: 22 },
  "Rabbeinu Bahya": { era: "RISHONIM", he: "רבנו בחיי", order: 23 },
  "Bekhor Shor": { era: "RISHONIM", he: "בכור שור", order: 24 },
  Ralbag: { era: "RISHONIM", he: "רלב״ג", order: 25 },
  Abarbanel: { era: "RISHONIM", he: "אברבנאל", order: 26 },
  Bartenura: { era: "RISHONIM", he: "ברטנורא", order: 27 },
  Rabbeinu_Bahya: { era: "RISHONIM", he: "רבנו בחיי", order: 23 },
  "Tosafot Yom Tov": { era: "ACHARONIM", he: "תוספות יום טוב", order: 40 },
  "Ikar Tosafot Yom Tov": { era: "ACHARONIM", he: "עיקר תוספות יום טוב", order: 41 },
  "Tiferet Yisrael": { era: "ACHARONIM", he: "תפארת ישראל", order: 42 },
  Maharsha: { era: "ACHARONIM", he: "מהרש״א", order: 43 },
  "Maharsha (Chiddushei Halachot)": { era: "ACHARONIM", he: "מהרש״א", order: 43 },
  Maharam: { era: "ACHARONIM", he: "מהר״ם", order: 44 },
  "Pnei Yehoshua": { era: "ACHARONIM", he: "פני יהושע", order: 45 },
  Rashash: { era: "ACHARONIM", he: "רש״ש", order: 46 },
  "Or HaChaim": { era: "ACHARONIM", he: "אור החיים", order: 47 },
  "Kli Yakar": { era: "ACHARONIM", he: "כלי יקר", order: 48 },
  "Siftei Chakhamim": { era: "ACHARONIM", he: "שפתי חכמים", order: 49 },
  Malbim: { era: "ACHARONIM", he: "מלבי״ם", order: 50 },
  "Haamek Davar": { era: "ACHARONIM", he: "העמק דבר", order: 51 },
  "Mizrachi": { era: "ACHARONIM", he: "מזרחי", order: 52 },
  "Gur Aryeh": { era: "ACHARONIM", he: "גור אריה", order: 53 },
  "Metzudat David": { era: "ACHARONIM", he: "מצודת דוד", order: 54 },
  "Metzudat Zion": { era: "ACHARONIM", he: "מצודת ציון", order: 55 },
  Steinsaltz: { era: "ACHARONIM", he: "שטיינזלץ", order: 80 },
  "Penei Moshe": { era: "ACHARONIM", he: "פני משה", order: 56 },
  "Korban HaEdah": { era: "ACHARONIM", he: "קרבן העדה", order: 57 },
  "Sheyarei Korban": { era: "ACHARONIM", he: "שיירי קרבן", order: 58 },
  "Mareh HaPanim": { era: "ACHARONIM", he: "מראה הפנים", order: 59 },
  "Gilyon HaShas": { era: "ACHARONIM", he: "גליון הש״ס", order: 60 },
  // משנה תורה
  "Hasagot HaRa'avad": { era: "RISHONIM", he: "השגות הראב״ד", order: 29 },
  "Maggid Mishneh": { era: "RISHONIM", he: "מגיד משנה", order: 30 },
  "Migdal Oz": { era: "RISHONIM", he: "מגדל עוז", order: 31 },
  "Kessef Mishneh": { era: "ACHARONIM", he: "כסף משנה", order: 61 },
  "Lechem Mishneh": { era: "ACHARONIM", he: "לחם משנה", order: 62 },
  "Mishneh LaMelech": { era: "ACHARONIM", he: "משנה למלך", order: 63 },
  "Ohr Sameach": { era: "ACHARONIM", he: "אור שמח", order: 64 },
  // שולחן ערוך
  "Turei Zahav": { era: "ACHARONIM", he: "ט״ז", order: 65 },
  "Siftei Kohen": { era: "ACHARONIM", he: "ש״ך", order: 66 },
  "Magen Avraham": { era: "ACHARONIM", he: "מגן אברהם", order: 67 },
  "Beur HaGra": { era: "ACHARONIM", he: "ביאור הגר״א", order: 68 },
  "Mishnah Berurah": { era: "ACHARONIM", he: "משנה ברורה", order: 69 },
  "Biur Halacha": { era: "ACHARONIM", he: "ביאור הלכה", order: 70 },
  "Ba'er Hetev": { era: "ACHARONIM", he: "באר היטב", order: 71 },
  "Pitchei Teshuva": { era: "ACHARONIM", he: "פתחי תשובה", order: 72 },
  "Be'er HaGolah": { era: "ACHARONIM", he: "באר הגולה", order: 73 },
  "Rabbi Akiva Eiger": { era: "ACHARONIM", he: "רבי עקיבא איגר", order: 74 },
  "Kaf HaChayim": { era: "ACHARONIM", he: "כף החיים", order: 79 },
  // מדרש רבה
  "Matnot Kehunah": { era: "ACHARONIM", he: "מתנות כהונה", order: 75 },
  "Etz Yosef": { era: "ACHARONIM", he: "עץ יוסף", order: 76 },
  "Perush Maharzu": { era: "ACHARONIM", he: "מהרז״ו", order: 77 },
  "Yefeh To'ar": { era: "ACHARONIM", he: "יפה תואר", order: 78 },
  "Ein Mishpat": { era: "OTHER", he: "עין משפט", order: 90 },
  "Mesorat HaShas": { era: "OTHER", he: "מסורת הש״ס", order: 91 },
  "Torah Or": { era: "OTHER", he: "תורה אור", order: 92 },
};

export interface CommentatorInfo {
  en: string;
  he: string;
  era: Era;
  order: number;
  /** מפרש מרכזי — נטען מראש לכל הפרק/העמוד (שאר המפרשים נטענים לפי דרישה) */
  primary: boolean;
}

/** המפרשים שנטענים מראש — בסיס "צורת הדף" ומפת המחלוקות */
const PRIMARY = new Set([
  "Rashi", "Tosafot", "Onkelos", "Targum Jonathan", "Targum Jerusalem", "Ramban", "Ibn Ezra", "Rashbam", "Sforno",
  "Rashba", "Ritva", "Ran", "Chiddushei Ramban", "Rabbeinu Chananel", "Bartenura", "Rambam", "Rabbeinu Yonah",
  "Or HaChaim", "Kli Yakar", "Chizkuni", "Mareh HaPanim", "Ba'er Hetev",
  "Tosafot Yom Tov", "Penei Moshe", "Korban HaEdah", "Metzudat David", "Radak",
  // משנה תורה, שולחן ערוך, מדרש רבה
  "Hasagot HaRa'avad", "Maggid Mishneh", "Kessef Mishneh", "Lechem Mishneh", "Turei Zahav", "Siftei Kohen", "Magen Avraham", "Mishnah Berurah", "Matnot Kehunah", "Etz Yosef",
]);

/** "Onkelos Genesis" -> "Onkelos", "Targum Jonathan on Genesis" -> "Targum Jonathan" */
export function canonicalCommentator(en: string): string {
  if (KNOWN[en]) return en;
  let best = "";
  for (const k of Object.keys(KNOWN)) if (k.length > best.length && en.startsWith(k + " ")) best = k;
  return best || en;
}

/**
 * מסווג מפרש לפי שמו ב-Sefaria, קטגוריית הפירוש ושנת החיבור (compDate).
 * ראשונים: עד שנת 1520 בערך (ברטנורא ובני דורו); אחרונים: מאז.
 */
export function classifyCommentator(rawEn: string, heFallback: string | undefined, category?: string, compYear?: number | null): CommentatorInfo {
  const en = canonicalCommentator(rawEn);
  const k = KNOWN[en];
  const he = heFallback && heFallback.trim() ? normalizeHeName(heFallback) : k?.he ?? rawEn;
  if (k) return { en, he: k.era === "TARGUM" ? k.he : he, era: k.era, order: k.order, primary: PRIMARY.has(en) };
  let era: Era = "OTHER";
  if (category === "Targum" || /targum/i.test(rawEn)) era = "TARGUM";
  else if (typeof compYear === "number") era = compYear < 1000 ? "GEONIM" : compYear < 1520 ? "RISHONIM" : "ACHARONIM";
  const order = era === "TARGUM" ? 5 : era === "GEONIM" ? 30 : era === "RISHONIM" ? 35 : era === "ACHARONIM" ? 60 : 100;
  return { en, he, era, order, primary: false };
}

/** אחידות גרשיים: "רש\"י" -> "רש״י" */
export function normalizeHeName(s: string): string {
  return s.replace(/"/g, "״").replace(/'/g, "׳").trim();
}

/** כל המפרשים המוכרים (שם Sefaria ושם עברי) — לזיהוי שמות בשאלה חופשית */
export function knownCommentators(): { en: string; he: string; era: Era }[] {
  return Object.entries(KNOWN).map(([en, k]) => ({ en, he: k.he, era: k.era }));
}

export function knownHeName(en: string): string | undefined {
  return KNOWN[en]?.he;
}

// ---------------------------------------------------------------------------
// פרופילי מחברים: מזהה הנושא ב-Sefaria (topics), ושנים משוערות למי שאין לו שנים שם
// (נבדק מול ה-API החי: /api/topics/{slug})
// ---------------------------------------------------------------------------

export const AUTHOR_TOPIC: Record<string, string> = {
  Rashi: "rashi",
  Tosafot: "tosafot",
  Ramban: "ramban",
  Rashba: "rashba1",
  Ritva: "ritva",
  "Ibn Ezra": "ibn-ezra",
  Rashbam: "rashbam",
  Rambam: "rambam",
  Bartenura: "ovadiah-bartenura",
  "Rabbeinu Yonah": "rabbeinu-yonah-gerondi",
  Onkelos: "onkelos",
  Maharal: "maharal",
  Radak: "radak",
  "Shulchan Arukh": "joseph-karo",
  Rema: "moses-isserles-(rema)",
  "Targum Jonathan": "jonathan-ben-uzziel",
  Sforno: "ovadiah-seforno",
  "Or HaChaim": "chaim-ibn-attar",
  Malbim: "malbim",
  "Rabbeinu Chananel": "rabeinu-chananel",
  "Penei Moshe": "moshe-margalit",
  "Tosafot Yom Tov": "yom-tov-lipmann-heller",
  "Metzudat David": "david-altschuler",
  Rif: "rif",
  Steinsaltz: "adin-steinsaltz",
  Chizkuni: "chizkuni1",
  "Kli Yakar": "shlomo-ephraim-ben-aaron-luntschitz",
};

/** שנים משוערות (ידע היסטורי כללי) — רק כשאין שנים ב-Sefaria. approx=true מוצג עם "בערך". */
export const APPROX_YEARS: Record<string, { from: number; to: number }> = {
  Tosafot: { from: 1100, to: 1300 },
  Onkelos: { from: 35, to: 120 },
  "Targum Jonathan": { from: -50, to: 50 },
  Chizkuni: { from: 1240, to: 1280 },
  Mishnah: { from: 10, to: 220 },
  Gemara: { from: 220, to: 500 },
  "Beit Shammai": { from: -30, to: 70 },
  "Beit Hillel": { from: -30, to: 70 },
  "Rabbi Eliezer": { from: 40, to: 120 },
  "Rabban Gamliel": { from: 50, to: 120 },
  "Rabbi Yosei": { from: 100, to: 170 },
  "Rav Nachman": { from: 250, to: 320 },
  Chakhamim: { from: 10, to: 220 },
  "Avot DeRabbi Natan": { from: 700, to: 900 },
};

export function topicForCommentator(slug: string): string | null {
  return AUTHOR_TOPIC[slug] ?? null;
}

export function commentatorForTopic(topic: string): string | null {
  return Object.entries(AUTHOR_TOPIC).find(([, t]) => t === topic)?.[0] ?? null;
}
