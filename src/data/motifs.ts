// סמל לכל ספר ולכל מפרש, מתוך האייקונים של האתר. הסמל רומז לתוכן הספר או לשם החיבור.
import type { Book } from "@/lib/catalog";

const BOOK: Record<string, string> = {
  Genesis: "tree", Exodus: "flame", Leviticus: "candle", Numbers: "compass", Deuteronomy: "scroll",
  Joshua: "flag", Judges: "scales", "I Samuel": "award", "II Samuel": "music", "I Kings": "building", "II Kings": "bolt",
  Isaiah: "spark", Jeremiah: "sad", Ezekiel: "eye", Hosea: "heart", Joel: "bell", Amos: "scales", Obadiah: "target", Jonah: "globe", Micah: "leaf", Nahum: "bolt", Habakkuk: "hourglass", Zephaniah: "sound", Haggai: "building", Zechariah: "menorah", Malachi: "mail",
  Psalms: "music", Proverbs: "bulb", Job: "help", "Song of Songs": "heart", Ruth: "leaf", Lamentations: "sad", Ecclesiastes: "hourglass", Esther: "mail", Daniel: "moon", Ezra: "pencil", Nehemiah: "building", "I Chronicles": "history", "II Chronicles": "history",
  Berakhot: "sun", Shabbat: "candle", Eruvin: "link", Pesachim: "cup", Yoma: "lock", Sukkah: "leaf", Beitzah: "check", "Rosh Hashanah": "bell", Taanit: "hand", Megillah: "scroll", "Moed Katan": "calendar", Chagigah: "people", Yevamot: "people", Ketubot: "doc", Nedarim: "chat", Nazir: "sprout", Sotah: "eyeOff", Gittin: "mail", Kiddushin: "heart",
  "Bava Kamma": "flame", "Bava Metzia": "search", "Bava Batra": "columns", Sanhedrin: "scales", Makkot: "stop", Shevuot: "hand", "Avodah Zarah": "warning", Horayot: "book", Zevachim: "flame", Menachot: "cup", Chullin: "leaf", Bekhorot: "star", Arakhin: "calc", Temurah: "shuffle", Keritot: "close", Meilah: "lock", Tamid: "sunrise", Niddah: "calendar",
};
const CORPUS: Partial<Record<Book["corpus"], string>> = { TANAKH: "scroll", MISHNAH: "columns", BAVLI: "books", YERUSHALMI: "building", MIDRASH: "chat", HALAKHA: "scales" };

/** משנה, תוספתא וירושלמי חולקים את הסמל עם המסכת שלהם */
export function bookMotif(b: Pick<Book, "en" | "corpus">): string {
  return BOOK[b.en] ?? BOOK[b.en.replace(/^(Mishnah|Tosefta|Jerusalem Talmud) /, "")] ?? CORPUS[b.corpus] ?? "book";
}

const PEOPLE: Record<string, string> = {
  Rashi: "bulb", Tosafot: "chat", Ramban: "eye", "Chiddushei Ramban": "eye", "Ibn Ezra": "star", Rashbam: "book", Radak: "letters", Rashba: "scales", Ritva: "search", Ran: "pencil", Rif: "clipboard", Rosh: "award", Rambam: "columns", "Rambam on Mishnah": "columns", Meiri: "building", "Rabbeinu Chananel": "history", "Rabbeinu Yonah": "sprout", Sforno: "leaf", Chizkuni: "link", "Rabbeinu Bahya": "spark", Ralbag: "calc", Abarbanel: "help", Bartenura: "globe", Onkelos: "shuffle", "Targum Onkelos": "shuffle", "Targum Jonathan": "scroll", "Tosafot Yom Tov": "sun", "Tiferet Yisrael": "menorah", Maharsha: "target", "Penei Yehoshua": "sunrise", "Or HaChaim": "flame", "Kli Yakar": "cup", "Siftei Chakhamim": "sound", Malbim: "tree", "Haamek Davar": "compass", "Gur Aryeh": "flag", "Metzudat David": "lock", "Metzudat Zion": "lock", Steinsaltz: "people", "Penei Moshe": "sun", "Korban HaEdah": "hand", "Shulchan Arukh": "book", Rema: "note", "Mishnah Berurah": "candle", "Magen Avraham": "star", "Turei Zahav": "columns", "Siftei Kohen": "chat", "Kessef Mishneh": "cup", "Hasagot HaRa'avad": "bolt", Maharal: "moon",
};
export const personMotif = (en: string): string | undefined => PEOPLE[en];

/** שם המחבר ליד שם החיבור, כשהם שונים */
export const FULL_NAME: Record<string, string> = {
  "Penei Moshe": "ר׳ משה מרגלית", "Mareh HaPanim": "ר׳ משה מרגלית", "Korban HaEdah": "ר׳ דוד פרנקל", "Sheyarei Korban": "ר׳ דוד פרנקל", "Penei Yehoshua": "ר׳ יעקב יהושע פלק", "Or HaChaim": "ר׳ חיים בן עטר", "Kli Yakar": "ר׳ שלמה אפרים מלונטשיץ", "Siftei Chakhamim": "ר׳ שבתי בס", "Haamek Davar": "הנצי״ב מוולוז׳ין", "Gur Aryeh": "המהר״ל מפראג", "Metzudat David": "ר׳ דוד ור׳ יחיאל הלל אלטשולר", "Metzudat Zion": "ר׳ דוד ור׳ יחיאל הלל אלטשולר", "Tosafot Yom Tov": "ר׳ יום טוב ליפמן הלר", "Tiferet Yisrael": "ר׳ ישראל ליפשיץ", "Mishnah Berurah": "החפץ חיים", "Magen Avraham": "ר׳ אברהם גומבינר", "Turei Zahav": "ר׳ דוד הלוי סגל", "Siftei Kohen": "ר׳ שבתי הכהן", "Kessef Mishneh": "ר׳ יוסף קארו", "Maggid Mishneh": "ר׳ וידאל די טולושא", "Lechem Mishneh": "ר׳ אברהם די בוטון", "Shita Mekubetzet": "ר׳ בצלאל אשכנזי", "Bekhor Shor": "ר׳ יוסף בכור שור", Bartenura: "ר׳ עובדיה מברטנורא",
};
