// 54 פרשות התורה — גבולות לפי Sefaria (alt_structs "Parasha", נבדק מול ה-API). ממוספר בכתיב העברי של הפסוקים.

export interface Parasha {
  he: string;
  en: string;
  book: "Genesis" | "Exodus" | "Leviticus" | "Numbers" | "Deuteronomy";
  /** [פרק, פסוק] התחלה וסוף (כולל) */
  start: [number, number];
  end: [number, number];
  /** כתיבים נוספים לזיהוי */
  alt?: string[];
}

const P = (he: string, en: string, book: Parasha["book"], s: string, e: string, alt?: string[]): Parasha => {
  const [sc, sv] = s.split(":").map(Number);
  const [ec, ev] = e.split(":").map(Number);
  return { he, en, book, start: [sc, sv], end: [ec, ev], alt };
};

export const PARASHOT: Parasha[] = [
  P("בראשית", "Bereshit", "Genesis", "1:1", "6:8"),
  P("נח", "Noach", "Genesis", "6:9", "11:32"),
  P("לך לך", "Lech Lecha", "Genesis", "12:1", "17:27", ["לך-לך"]),
  P("וירא", "Vayera", "Genesis", "18:1", "22:24"),
  P("חיי שרה", "Chayei Sara", "Genesis", "23:1", "25:18"),
  P("תולדות", "Toldot", "Genesis", "25:19", "28:9", ["תלדות"]),
  P("ויצא", "Vayetzei", "Genesis", "28:10", "32:3"),
  P("וישלח", "Vayishlach", "Genesis", "32:4", "36:43"),
  P("וישב", "Vayeshev", "Genesis", "37:1", "40:23"),
  P("מקץ", "Miketz", "Genesis", "41:1", "44:17"),
  P("ויגש", "Vayigash", "Genesis", "44:18", "47:27"),
  P("ויחי", "Vayechi", "Genesis", "47:28", "50:26"),
  P("שמות", "Shemot", "Exodus", "1:1", "6:1"),
  P("וארא", "Vaera", "Exodus", "6:2", "9:35"),
  P("בא", "Bo", "Exodus", "10:1", "13:16"),
  P("בשלח", "Beshalach", "Exodus", "13:17", "17:16"),
  P("יתרו", "Yitro", "Exodus", "18:1", "20:23"),
  P("משפטים", "Mishpatim", "Exodus", "21:1", "24:18"),
  P("תרומה", "Terumah", "Exodus", "25:1", "27:19"),
  P("תצוה", "Tetzaveh", "Exodus", "27:20", "30:10", ["תצווה"]),
  P("כי תשא", "Ki Tisa", "Exodus", "30:11", "34:35"),
  P("ויקהל", "Vayakhel", "Exodus", "35:1", "38:20"),
  P("פקודי", "Pekudei", "Exodus", "38:21", "40:38"),
  P("ויקרא", "Vayikra", "Leviticus", "1:1", "5:26"),
  P("צו", "Tzav", "Leviticus", "6:1", "8:36"),
  P("שמיני", "Shmini", "Leviticus", "9:1", "11:47"),
  P("תזריע", "Tazria", "Leviticus", "12:1", "13:59"),
  P("מצורע", "Metzora", "Leviticus", "14:1", "15:33"),
  P("אחרי מות", "Achrei Mot", "Leviticus", "16:1", "18:30", ["אחרי"]),
  P("קדושים", "Kedoshim", "Leviticus", "19:1", "20:27"),
  P("אמור", "Emor", "Leviticus", "21:1", "24:23"),
  P("בהר", "Behar", "Leviticus", "25:1", "26:2"),
  P("בחוקותי", "Bechukotai", "Leviticus", "26:3", "27:34", ["בחקתי", "בחוקתי"]),
  P("במדבר", "Bamidbar", "Numbers", "1:1", "4:20"),
  P("נשא", "Nasso", "Numbers", "4:21", "7:89"),
  P("בהעלותך", "Beha'alotcha", "Numbers", "8:1", "12:16", ["בהעלתך"]),
  P("שלח", "Sh'lach", "Numbers", "13:1", "15:41", ["שלח לך"]),
  P("קרח", "Korach", "Numbers", "16:1", "18:32", ["קורח"]),
  P("חקת", "Chukat", "Numbers", "19:1", "22:1", ["חוקת"]),
  P("בלק", "Balak", "Numbers", "22:2", "25:9"),
  P("פינחס", "Pinchas", "Numbers", "25:10", "30:1", ["פנחס"]),
  P("מטות", "Matot", "Numbers", "30:2", "32:42", ["מטת"]),
  P("מסעי", "Masei", "Numbers", "33:1", "36:13"),
  P("דברים", "Devarim", "Deuteronomy", "1:1", "3:22"),
  P("ואתחנן", "Vaetchanan", "Deuteronomy", "3:23", "7:11"),
  P("עקב", "Eikev", "Deuteronomy", "7:12", "11:25"),
  P("ראה", "Re'eh", "Deuteronomy", "11:26", "16:17"),
  P("שופטים", "Shoftim", "Deuteronomy", "16:18", "21:9", ["שפטים"]),
  P("כי תצא", "Ki Teitzei", "Deuteronomy", "21:10", "25:19"),
  P("כי תבוא", "Ki Tavo", "Deuteronomy", "26:1", "29:8", ["כי תבא"]),
  P("נצבים", "Nitzavim", "Deuteronomy", "29:9", "30:20", ["ניצבים"]),
  P("וילך", "Vayeilech", "Deuteronomy", "31:1", "31:30"),
  P("האזינו", "Ha'Azinu", "Deuteronomy", "32:1", "32:52"),
  P("וזאת הברכה", "V'Zot HaBerachah", "Deuteronomy", "33:1", "34:12", ["זאת הברכה"]),
];

const cmp = (a: [number, number], b: [number, number]) => a[0] - b[0] || a[1] - b[1];

/** הפרשה שבה נמצא הפסוק */
export function parashaOf(book: string, chapter: number, verse = 1): Parasha | null {
  return PARASHOT.find((p) => p.book === book && cmp(p.start, [chapter, verse]) <= 0 && cmp([chapter, verse], p.end) <= 0) ?? null;
}

/** כל הפרשות שחלק מהפרק שייך להן (פרק יכול להתחלק בין שתי פרשות) */
export function parashotInChapter(book: string, chapter: number): Parasha[] {
  return PARASHOT.filter((p) => p.book === book && p.start[0] <= chapter && chapter <= p.end[0]);
}

const norm = (s: string) =>
  s
    .replace(/[֑-ׇ]/g, "")
    .replace(/[-־]/g, " ")
    .replace(/["״'׳]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** זיהוי "פרשת לך לך" / "בפרשת נח" / "פרשה: וירא" — רק עם המילה "פרשת/פרשה" (כדי ש"שמות"/"ראה" לא ייתפסו בטעות) */
export function findParasha(text: string): Parasha | null {
  const t = ` ${norm(text)} `;
  const m = t.match(/ ב?(?:ה)?פרש(?:ת|ה|ת השבוע)?:? (.+)$/);
  if (!m) return null;
  const rest = ` ${m[1]} `;
  let best: Parasha | null = null;
  let bestLen = 0;
  for (const p of PARASHOT)
    for (const name of [p.he, ...(p.alt ?? [])].map(norm)) {
      if (rest.startsWith(` ${name} `) && name.length > bestLen) {
        best = p;
        bestLen = name.length;
      }
    }
  return best;
}

export const parashaRange = (p: Parasha) => `${p.start[0]}:${p.start[1]}–${p.end[0]}:${p.end[1]}`;

/**
 * הצעת פרשה לחיפוש: "פרשת X" או שם פרשה לבד (מילה או שתיים). מחזיר את הפרשה ואם זו התאמה מדויקת או "אולי התכוונתם"
 * (מרחק עריכה עד 1 לשם קצר, עד 2 לשם ארוך).
 */
export function suggestParasha(text: string, dist: (a: string, b: string) => number): { parasha: Parasha; exact: boolean } | null {
  const exact = findParasha(text);
  if (exact) return { parasha: exact, exact: true };
  const t = norm(text).replace(/^ב?ה?פרש(?:ת|ה)(?: השבוע)?:? /, "");
  const hadWord = t !== norm(text);
  if (!t || t.split(" ").length > 3) return null;
  // בלי המילה "פרשת": שמות שהם גם שמות ספרים או מילים נפוצות — לא מציעים
  if (!hadWord && AMBIGUOUS.has(t)) return null;
  let best: { p: Parasha; d: number } | null = null;
  for (const p of PARASHOT)
    for (const name of [p.he, ...(p.alt ?? [])].map(norm)) {
      const d = name === t ? 0 : dist(name, t);
      const max = hadWord ? (name.length <= 4 ? 1 : 2) : name.length >= 5 ? 1 : 0;
      if (d <= max && (!best || d < best.d)) best = { p, d };
    }
  if (!best) return null;
  return { parasha: best.p, exact: best.d === 0 };
}

const AMBIGUOUS = new Set(["בראשית", "שמות", "ויקרא", "במדבר", "דברים", "ראה", "נח", "בא", "צו", "אמור", "בהר", "שלח", "קרח", "בלק", "תצא", "תבוא", "שופטים", "יתרו", "משפטים", "תרומה", "מקץ"]);
