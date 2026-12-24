// מחבר ותקופה לכל ספר בספרייה — לפי המסורת (בבא בתרא יד ע״ב–טו ע״א לתנ״ך) והידוע על חתימת הספרים.
// "source" — מראה מקום למסורת עצמה, כשיש.

import type { Book } from "../lib/catalog";

export interface BookAuthor {
  author: string;
  era: string;
  source?: { label: string; ref: string };
}

const BB = { label: "בבא בתרא יד ע״ב", ref: "Bava_Batra.14b" };
const BB15 = { label: "בבא בתרא טו ע״א", ref: "Bava_Batra.15a" };

const TANAKH: Record<string, BookAuthor> = {
  Torah: { author: "משה רבנו (שמונה הפסוקים האחרונים — יהושע)", era: "יציאת מצרים והמדבר", source: BB },
  Joshua: { author: "יהושע (סוף הספר — אלעזר ופנחס)", era: "כניסה לארץ", source: BB },
  Judges: { author: "שמואל", era: "תקופת השופטים", source: BB },
  Samuel: { author: "שמואל (והשלימו גד החוזה ונתן הנביא)", era: "ראשית המלוכה", source: BB },
  Kings: { author: "ירמיהו", era: "סוף ימי בית ראשון", source: BB },
  Jeremiah: { author: "ירמיהו", era: "חורבן בית ראשון", source: BB },
  Lamentations: { author: "ירמיהו", era: "חורבן בית ראשון", source: BB },
  Hezekiah: { author: "חזקיהו וסיעתו", era: "ימי חזקיהו מלך יהודה", source: BB15 },
  Assembly: { author: "אנשי כנסת הגדולה", era: "ראשית ימי בית שני", source: BB15 },
  Psalms: { author: "דוד המלך, על ידי עשרה זקנים", era: "ימי דוד", source: BB },
  Ruth: { author: "שמואל", era: "תקופת השופטים", source: BB },
  Job: { author: "משה רבנו", era: "לפי המסורה בגמרא (ויש בזה דעות)", source: BB15 },
  Ezra: { author: "עזרא הסופר (והשלימו נחמיה)", era: "שיבת ציון", source: BB15 },
};

const TANAKH_BOOK: Record<string, keyof typeof TANAKH> = {
  Genesis: "Torah", Exodus: "Torah", Leviticus: "Torah", Numbers: "Torah", Deuteronomy: "Torah",
  Joshua: "Joshua", Judges: "Judges", "I Samuel": "Samuel", "II Samuel": "Samuel", "I Kings": "Kings", "II Kings": "Kings",
  Isaiah: "Hezekiah", Proverbs: "Hezekiah", "Song of Songs": "Hezekiah", Ecclesiastes: "Hezekiah",
  Jeremiah: "Jeremiah", Lamentations: "Lamentations",
  Ezekiel: "Assembly", Daniel: "Assembly", Esther: "Assembly",
  Hosea: "Assembly", Joel: "Assembly", Amos: "Assembly", Obadiah: "Assembly", Jonah: "Assembly", Micah: "Assembly", Nahum: "Assembly", Habakkuk: "Assembly", Zephaniah: "Assembly", Haggai: "Assembly", Zechariah: "Assembly", Malachi: "Assembly",
  Psalms: "Psalms", Ruth: "Ruth", Job: "Job",
  Ezra: "Ezra", Nehemiah: "Ezra", "I Chronicles": "Ezra", "II Chronicles": "Ezra",
};

export function bookAuthor(b: Pick<Book, "en" | "corpus" | "author" | "era">): BookAuthor {
  if (b.author) return { author: b.author, era: b.era ?? "" };
  switch (b.corpus) {
    case "TANAKH":
      return TANAKH[TANAKH_BOOK[b.en] ?? "Assembly"];
    case "MISHNAH":
      return { author: "רבי יהודה הנשיא", era: "התנאים — נחתמה בסביבות שנת 200 לספירה" };
    case "TOSEFTA":
      return { author: "רבי חייא ורבי אושעיא (לפי המסורת)", era: "סוף תקופת התנאים" };
    case "BAVLI":
      return { author: "רב אשי ורבינא (״סוף הוראה״)", era: "האמוראים בבבל — נחתם בסביבות שנת 500 לספירה", source: { label: "בבא מציעא פו ע״א", ref: "Bava_Metzia.86a" } };
    case "YERUSHALMI":
      return { author: "חכמי ארץ ישראל (מיוחס לרבי יוחנן)", era: "האמוראים בארץ ישראל — נחתם בסביבות שנת 400 לספירה" };
    case "MIDRASH":
      return { author: "חכמי ארץ ישראל (לא מחבר יחיד)", era: "האמוראים ואילך — זמן החתימה שונה בין מדרש למדרש" };
    case "MACHSHAVA":
      return { author: "ראו בשער הספר", era: "" };
    case "HALAKHA":
      return b.en.startsWith("Shulchan Arukh")
        ? { author: "רבי יוסף קארו, עם הגהות הרמ״א (רבי משה איסרליש)", era: "האחרונים — נדפס לראשונה בשנת 1565" }
        : { author: "הרמב״ם (רבי משה בן מימון)", era: "הראשונים — הושלם בסביבות שנת 1180 במצרים" };
  }
}
