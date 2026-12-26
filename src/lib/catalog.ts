// קטלוג מלא של הספרים בספרייה: תנ״ך, משנה, תלמוד בבלי וירושלמי, תוספתא, מדרשים, ספרי הלכה, מוסר, מחשבה וזוהר.
// שמות הספרים באנגלית תואמים לכותרות של Sefaria.
// ארבעת הקורפוסים הראשונים מוגדרים כאן ידנית; השאר נוצרים מ-Sefaria (scripts/gen-catalog-extra.ts, scripts/gen-catalog-more.ts).

import extra from "../data/catalog-extra.json";
import more from "../data/catalog-more.json";

export type Corpus = "TANAKH" | "MISHNAH" | "BAVLI" | "YERUSHALMI" | "TOSEFTA" | "MIDRASH" | "HALAKHA" | "MACHSHAVA";

/** סדר הקורפוסים בספרייה */
export const CORPORA: Corpus[] = ["TANAKH", "MISHNAH", "BAVLI", "YERUSHALMI", "TOSEFTA", "MIDRASH", "HALAKHA", "MACHSHAVA"];

export interface Book {
  /** כותרת Sefaria, לדוגמה "Bava Metzia" או "Mishnah Berakhot" */
  en: string;
  /** שם עברי לתצוגה */
  he: string;
  corpus: Corpus;
  /** קבוצה במדף: "תורה", "סדר זרעים" וכו׳ */
  group: string;
  /** מספר פרקים (תנ״ך, משנה, ירושלמי) */
  chapters?: number;
  /** דף ראשון ואחרון (בבלי), לדוגמה "2a" ו-"64a" */
  firstDaf?: string;
  lastDaf?: string;
  /** שמות נוספים לחיפוש */
  aliases?: string[];
  /** שם היחידה כשהוא שונה מברירת המחדל של הקורפוס: פיסקא, סימן, שער, מצווה… */
  noun?: string;
  /** פרקים ריקים בנוסח של Sefaria — לא מוצגים */
  skip?: number[];
  author?: string;
  era?: string;
  /** נתיב הקטגוריה ב-Sefaria, לסינון בחיפוש */
  path?: string;
}

export const CORPUS_LABELS: Record<Corpus, string> = {
  TANAKH: "תנ״ך",
  MISHNAH: "משנה",
  BAVLI: "תלמוד בבלי",
  YERUSHALMI: "תלמוד ירושלמי",
  TOSEFTA: "תוספתא",
  MIDRASH: "מדרש",
  HALAKHA: "הלכה",
  MACHSHAVA: "מוסר ומחשבה",
};

/** שם היחידה בכל קורפוס: פרק / פרשה / סימן */
export function sectionNoun(book: Book | undefined): string {
  if (!book) return "פרק";
  if (book.noun) return book.noun;
  if (book.corpus === "MIDRASH") return "פרשה";
  if (book.en.startsWith("Shulchan Arukh")) return "סימן";
  return "פרק";
}

const NOUN_PLURALS: Record<string, string> = { פרק: "פרקים", פרשה: "פרשות", סימן: "סימנים", פיסקא: "פיסקאות", מזמור: "מזמורים", כלל: "כללים", מצווה: "מצוות", שער: "שערים", ערך: "ערכים", מאמר: "מאמרים" };
/** שם היחידה ברבים: פרקים / סימנים / מצוות */
export function sectionNounPlural(book: Book | undefined): string {
  return NOUN_PLURALS[sectionNoun(book)] ?? "פרקים";
}

type T = [en: string, he: string, chapters: number, aliases?: string[]];

const TORAH: T[] = [
  ["Genesis", "בראשית", 50],
  ["Exodus", "שמות", 40],
  ["Leviticus", "ויקרא", 27],
  ["Numbers", "במדבר", 36],
  ["Deuteronomy", "דברים", 34],
];
const NEVIIM: T[] = [
  ["Joshua", "יהושע", 24],
  ["Judges", "שופטים", 21],
  ["I Samuel", "שמואל א", 31, ["שמואל א׳", "שמ״א"]],
  ["II Samuel", "שמואל ב", 24, ["שמואל ב׳", "שמ״ב"]],
  ["I Kings", "מלכים א", 22, ["מלכים א׳", "מל״א"]],
  ["II Kings", "מלכים ב", 25, ["מלכים ב׳", "מל״ב"]],
  ["Isaiah", "ישעיהו", 66, ["ישעיה"]],
  ["Jeremiah", "ירמיהו", 52, ["ירמיה"]],
  ["Ezekiel", "יחזקאל", 48],
  ["Hosea", "הושע", 14],
  ["Joel", "יואל", 4],
  ["Amos", "עמוס", 9],
  ["Obadiah", "עובדיה", 1],
  ["Jonah", "יונה", 4],
  ["Micah", "מיכה", 7],
  ["Nahum", "נחום", 3],
  ["Habakkuk", "חבקוק", 3],
  ["Zephaniah", "צפניה", 3],
  ["Haggai", "חגי", 2],
  ["Zechariah", "זכריה", 14],
  ["Malachi", "מלאכי", 3],
];
const KETUVIM: T[] = [
  ["Psalms", "תהילים", 150, ["תהלים"]],
  ["Proverbs", "משלי", 31],
  ["Job", "איוב", 42],
  ["Song of Songs", "שיר השירים", 8, ["שה״ש"]],
  ["Ruth", "רות", 4],
  ["Lamentations", "איכה", 5],
  ["Ecclesiastes", "קהלת", 12],
  ["Esther", "אסתר", 10],
  ["Daniel", "דניאל", 12],
  ["Ezra", "עזרא", 10],
  ["Nehemiah", "נחמיה", 13],
  ["I Chronicles", "דברי הימים א", 29, ["דה״א", "דברי הימים א׳"]],
  ["II Chronicles", "דברי הימים ב", 36, ["דה״ב", "דברי הימים ב׳"]],
];

/** מסכתות לפי סדרים: [שם Sefaria (ללא קידומת), שם עברי, פרקים] */
const SEDARIM: { he: string; tractates: T[] }[] = [
  {
    he: "סדר זרעים",
    tractates: [
      ["Berakhot", "ברכות", 9],
      ["Peah", "פאה", 8],
      ["Demai", "דמאי", 7],
      ["Kilayim", "כלאים", 9],
      ["Sheviit", "שביעית", 10],
      ["Terumot", "תרומות", 11],
      ["Maasrot", "מעשרות", 5],
      ["Maaser Sheni", "מעשר שני", 5],
      ["Challah", "חלה", 4],
      ["Orlah", "ערלה", 3],
      ["Bikkurim", "ביכורים", 4, ["בכורים"]],
    ],
  },
  {
    he: "סדר מועד",
    tractates: [
      ["Shabbat", "שבת", 24],
      ["Eruvin", "עירובין", 10, ["ערובין"]],
      ["Pesachim", "פסחים", 10],
      ["Shekalim", "שקלים", 8],
      ["Yoma", "יומא", 8],
      ["Sukkah", "סוכה", 5],
      ["Beitzah", "ביצה", 5],
      ["Rosh Hashanah", "ראש השנה", 4],
      ["Taanit", "תענית", 4],
      ["Megillah", "מגילה", 4],
      ["Moed Katan", "מועד קטן", 3],
      ["Chagigah", "חגיגה", 3],
    ],
  },
  {
    he: "סדר נשים",
    tractates: [
      ["Yevamot", "יבמות", 16],
      ["Ketubot", "כתובות", 13],
      ["Nedarim", "נדרים", 11],
      ["Nazir", "נזיר", 9],
      ["Sotah", "סוטה", 9],
      ["Gittin", "גיטין", 9],
      ["Kiddushin", "קידושין", 4, ["קדושין"]],
    ],
  },
  {
    he: "סדר נזיקין",
    tractates: [
      ["Bava Kamma", "בבא קמא", 10, ["ב״ק"]],
      ["Bava Metzia", "בבא מציעא", 10, ["ב״מ"]],
      ["Bava Batra", "בבא בתרא", 10, ["ב״ב"]],
      ["Sanhedrin", "סנהדרין", 11],
      ["Makkot", "מכות", 3],
      ["Shevuot", "שבועות", 8],
      ["Eduyot", "עדויות", 8],
      ["Avodah Zarah", "עבודה זרה", 5, ["ע״ז"]],
      ["Pirkei Avot", "פרקי אבות", 6, ["אבות", "מסכת אבות"]],
      ["Horayot", "הוריות", 3],
    ],
  },
  {
    he: "סדר קדשים",
    tractates: [
      ["Zevachim", "זבחים", 14],
      ["Menachot", "מנחות", 13],
      ["Chullin", "חולין", 12],
      ["Bekhorot", "בכורות", 9],
      ["Arakhin", "ערכין", 9],
      ["Temurah", "תמורה", 7],
      ["Keritot", "כריתות", 6],
      ["Meilah", "מעילה", 6],
      ["Tamid", "תמיד", 7],
      ["Middot", "מידות", 5, ["מדות"]],
      ["Kinnim", "קינים", 3],
    ],
  },
  {
    he: "סדר טהרות",
    tractates: [
      ["Kelim", "כלים", 30],
      ["Oholot", "אהלות", 18, ["אוהלות"]],
      ["Negaim", "נגעים", 14],
      ["Parah", "פרה", 12],
      ["Tahorot", "טהרות", 10],
      ["Mikvaot", "מקואות", 10],
      ["Niddah", "נדה", 10],
      ["Makhshirin", "מכשירין", 6],
      ["Zavim", "זבים", 5],
      ["Tevul Yom", "טבול יום", 4],
      ["Yadayim", "ידים", 4, ["ידיים"]],
      ["Oktzin", "עוקצים", 3, ["עוקצין"]],
    ],
  },
];

/** תלמוד בבלי: [שם, דף ראשון, דף אחרון] */
const BAVLI_RANGES: Record<string, [string, string]> = {
  Berakhot: ["2a", "64a"],
  Shabbat: ["2a", "157b"],
  Eruvin: ["2a", "105a"],
  Pesachim: ["2a", "121b"],
  Yoma: ["2a", "88a"],
  Sukkah: ["2a", "56b"],
  Beitzah: ["2a", "40b"],
  "Rosh Hashanah": ["2a", "35a"],
  Taanit: ["2a", "31a"],
  Megillah: ["2a", "32a"],
  "Moed Katan": ["2a", "29a"],
  Chagigah: ["2a", "27a"],
  Yevamot: ["2a", "122b"],
  Ketubot: ["2a", "112b"],
  Nedarim: ["2a", "91b"],
  Nazir: ["2a", "66b"],
  Sotah: ["2a", "49b"],
  Gittin: ["2a", "90b"],
  Kiddushin: ["2a", "82b"],
  "Bava Kamma": ["2a", "119b"],
  "Bava Metzia": ["2a", "119a"],
  "Bava Batra": ["2a", "176b"],
  Sanhedrin: ["2a", "113b"],
  Makkot: ["2a", "24b"],
  Shevuot: ["2a", "49b"],
  "Avodah Zarah": ["2a", "76b"],
  Horayot: ["2a", "14a"],
  Zevachim: ["2a", "120b"],
  Menachot: ["2a", "110a"],
  Chullin: ["2a", "142a"],
  Bekhorot: ["2a", "61a"],
  Arakhin: ["2a", "34a"],
  Temurah: ["2a", "34a"],
  Keritot: ["2a", "28b"],
  Meilah: ["2a", "22a"],
  Tamid: ["25b", "33b"],
  Niddah: ["2a", "73a"],
};

/** מסכתות שיש להן תלמוד ירושלמי (נידה: ארבעה פרקים בלבד) */
const YERUSHALMI_TRACTATES = new Set([
  "Berakhot", "Peah", "Demai", "Kilayim", "Sheviit", "Terumot", "Maasrot", "Maaser Sheni", "Challah", "Orlah", "Bikkurim",
  "Shabbat", "Eruvin", "Pesachim", "Shekalim", "Yoma", "Sukkah", "Beitzah", "Rosh Hashanah", "Taanit", "Megillah", "Moed Katan", "Chagigah",
  "Yevamot", "Ketubot", "Nedarim", "Nazir", "Sotah", "Gittin", "Kiddushin",
  "Bava Kamma", "Bava Metzia", "Bava Batra", "Sanhedrin", "Makkot", "Shevuot", "Avodah Zarah", "Horayot",
  "Niddah",
]);

function build(): Book[] {
  const books: Book[] = [];
  const tanakh = (list: T[], group: string) =>
    list.forEach(([en, he, chapters, aliases]) => books.push({ en, he, corpus: "TANAKH", group, chapters, aliases }));
  tanakh(TORAH, "תורה");
  tanakh(NEVIIM, "נביאים");
  tanakh(KETUVIM, "כתובים");

  for (const seder of SEDARIM) {
    for (const [name, he, chapters, aliases] of seder.tractates) {
      const en = name === "Pirkei Avot" ? name : `Mishnah ${name}`;
      books.push({ en, he, corpus: "MISHNAH", group: seder.he, chapters, aliases });
    }
  }
  for (const seder of SEDARIM) {
    for (const [name, he, , aliases] of seder.tractates) {
      const range = BAVLI_RANGES[name];
      if (range) books.push({ en: name, he, corpus: "BAVLI", group: seder.he, firstDaf: range[0], lastDaf: range[1], aliases });
    }
  }
  for (const seder of SEDARIM) {
    for (const [name, he, chapters, aliases] of seder.tractates) {
      if (YERUSHALMI_TRACTATES.has(name)) {
        books.push({
          en: `Jerusalem Talmud ${name}`,
          he,
          corpus: "YERUSHALMI",
          group: seder.he,
          chapters: name === "Niddah" ? 4 : chapters,
          aliases,
        });
      }
    }
  }
  for (const b of (extra as { books: Book[] }).books) books.push(b);
  for (const b of (more as { books: Book[] }).books) books.push(b);
  return books;
}

export const BOOKS: Book[] = build();

const BY_EN = new Map(BOOKS.map((b) => [b.en.toLowerCase(), b]));

export function findBook(en: string): Book | undefined {
  return BY_EN.get(en.replace(/_/g, " ").trim().toLowerCase());
}

export function booksByCorpus(corpus: Corpus): Book[] {
  return BOOKS.filter((b) => b.corpus === corpus);
}

/** קיבוץ ספרים לפי group בסדר הופעתם */
export function groupBooks(books: Book[]): { group: string; books: Book[] }[] {
  const out: { group: string; books: Book[] }[] = [];
  for (const b of books) {
    let g = out.find((x) => x.group === b.group);
    if (!g) out.push((g = { group: b.group, books: [] }));
    g.books.push(b);
  }
  return out;
}

export function bookUrlTitle(book: Book): string {
  return book.en.replace(/ /g, "_");
}

/** "2a" -> {daf: 2, amud: "a"} */
export function parseAmud(s: string): { daf: number; amud: "a" | "b" } | null {
  const m = /^(\d+)([ab])$/.exec(s);
  if (!m) return null;
  return { daf: Number(m[1]), amud: m[2] as "a" | "b" };
}

/** רשימת כל העמודים של מסכת בבלי */
export function listAmudim(book: Book): string[] {
  if (!book.firstDaf || !book.lastDaf) return [];
  const first = parseAmud(book.firstDaf)!;
  const last = parseAmud(book.lastDaf)!;
  const out: string[] = [];
  for (let d = first.daf; d <= last.daf; d++) {
    for (const a of ["a", "b"] as const) {
      if (d === first.daf && a === "a" && first.amud === "b") continue;
      if (d === last.daf && a === "b" && last.amud === "a") continue;
      out.push(`${d}${a}`);
    }
  }
  return out;
}

/** הספר הראשון/ההפניה הראשונה של ספר */
export function firstSection(book: Book): string {
  return book.corpus === "BAVLI" ? book.firstDaf ?? "2a" : "1";
}

export function isValidSection(book: Book, section: string): boolean {
  if (book.corpus === "BAVLI") return listAmudim(book).includes(section);
  const n = Number(section);
  return Number.isInteger(n) && n >= 1 && n <= (book.chapters ?? 0) && !book.skip?.includes(n);
}

/** צבע (משתנה CSS) ואייקון לכל קורפוס */
/** גוון עמוק לכריכות ולארונות, זהה בכל מצבי התצוגה */
export const CORPUS_DEEP: Record<Corpus, string> = { TANAKH: "#7a4a16", MISHNAH: "#1f5a40", BAVLI: "#6d3218", YERUSHALMI: "#17586a", TOSEFTA: "#5b5719", MIDRASH: "#563073", HALAKHA: "#24427f", MACHSHAVA: "#73284f" };
export const CORPUS_STYLE: Record<Corpus, { color: string; icon: string }> = {
  TANAKH: { color: "var(--c-tanakh)", icon: "📜" },
  MISHNAH: { color: "var(--c-mishnah)", icon: "🌿" },
  BAVLI: { color: "var(--c-bavli)", icon: "📚" },
  YERUSHALMI: { color: "var(--c-yerushalmi)", icon: "🏛️" },
  TOSEFTA: { color: "var(--c-tosefta)", icon: "📗" },
  MIDRASH: { color: "var(--c-midrash)", icon: "🕊️" },
  HALAKHA: { color: "var(--c-halakha)", icon: "⚖️" },
  MACHSHAVA: { color: "var(--c-machshava)", icon: "🕯️" },
};

/** גודל יחסי של ספר (פרקים / דפים) — לגובה השדרה במדף */
export function bookSize(book: Book): number {
  if (book.corpus === "BAVLI") return Number((book.lastDaf ?? "2a").replace(/\D/g, ""));
  if ((book.chapters ?? 0) > 60 && ["HALAKHA", "MACHSHAVA", "MIDRASH"].includes(book.corpus)) return 70 + (book.chapters ?? 0) / 10;
  return (book.chapters ?? 1) * (book.corpus === "TANAKH" ? 2.2 : book.corpus === "MIDRASH" ? 1 : book.corpus === "HALAKHA" || book.corpus === "MACHSHAVA" ? 4 : 9);
}

/** כל היחידות (פרקים / עמודים) של ספר, לפי הסדר */
export function bookSections(book: Book): string[] {
  if (book.corpus === "BAVLI") return listAmudim(book);
  return Array.from({ length: book.chapters ?? 0 }, (_, i) => String(i + 1)).filter((s) => !book.skip?.includes(Number(s)));
}

/** מראי המקום (URL) של כל היחידות בספר */
export function bookUnits(book: Book): string[] {
  return bookSections(book).map((s) => `${bookUrlTitle(book)}.${s}`);
}
