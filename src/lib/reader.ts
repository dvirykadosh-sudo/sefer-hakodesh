"use client";

// הגדרות קריאה, הערות והדגשות אישיות, ודף מקורות — נשמרים בדפדפן.

import { createLocalStore } from "./local-store";
import { partialNikud } from "./reading-tools";

// ---------------------------------------------------------------------------
// הגדרות קריאה
// ---------------------------------------------------------------------------

export type NikudMode = "full" | "no-teamim" | "none" | "hard";
export type ViewMode = "clean" | "daf" | "continuous";

export interface ReaderSettings {
  /** קנה מידה לגופן המקור (0.8–1.8) */
  scale: number;
  /** ריווח שורות (1.6–2.6) */
  leading: number;
  nikud: NikudMode;
  /** תרגום אנגלי לצד המקור */
  english: boolean;
  /** גופן מקור: סריף מסורתי או סנס קריא */
  font: "serif" | "sans" | "noto" | "david";
  /** פירושים בחלונית העומק ובקריאה רציפה בכתב רש״י */
  rashi: boolean;
  /** גם טקסט המקור בכתב רש״י */
  rashiSource?: boolean;
  /** רקע של מדפי ספרים בצידי הטקסט */
  beitMidrash?: boolean;
  /** הגדרות באנגלית במילון (false = רק מה שבעברית) */
  dictEnglish?: boolean;
  /** רוחב עמודת הקריאה */
  width: "narrow" | "normal" | "wide";
  /** יישור לשני הצדדים */
  justify: boolean;
  /** מספרי הקטעים */
  numbers: boolean;
  /** תגיות מחלוקות/פירושים/קשרים מתחת לקטעים */
  badges: boolean;
  /** ניגודיות גבוהה */
  contrast: boolean;
  /** כיבוי אנימציות */
  motion: boolean;
  /** קונפטי וחגיגות בסיום פרק/תוכנית ("מצב שקט" = false) */
  celebrate: boolean;
  /** הודעות קופצות נשארות זמן כפול */
  toastLong: boolean;
  /** קנה מידה לגופן הפירושים (0.8–1.5) */
  commentScale: number;
  /** מצב "לחיצה על מילה = מילון" */
  dictionary: boolean;
  /** מהירות הקראה */
  ttsRate: number;
  /** הצגת שם ה׳ (שם הוי״ה): כמו בטקסט / ה׳ / ד׳ (מתאים להדפסה) */
  godName: "plain" | "hey" | "dalet";
  /** ריווח אותיות בטקסט המקור (em, 0–0.12) */
  letterSpacing: number;
  /** סרגל קריאה שעוקב אחרי העכבר/האצבע */
  ruler: boolean;
  /** "עיניים עייפות" — גוון חם ומופחת אור כחול בכל האתר */
  warm: boolean;
  /** מעבר אוטומטי: לילה מ-19:00 עד 06:00, יום בשאר השעות */
  autoNight: boolean;
  /** צבע העיטורים בערכת הלילה */
  gilt: "gold" | "silver" | "copper" | "tekhelet";
  /** צבע הכפתורים והקישורים */
  accent: "blue" | "olive" | "wine" | "plum" | "sea";
  /** גודל הממשק כולו (0.85–1.3) */
  uiScale: number;
  /** גופן הממשק: Heebo / סריף (פרנק רוהל) / גופן המערכת */
  uiFont: "heebo" | "serif" | "system";
  /** פלטת צבעים לשיטות בטוחה לעיוורי צבעים (Okabe–Ito) */
  colorblind: boolean;
  /** אזורי לחיצה גדולים (44px לפחות) */
  bigTargets: boolean;
  /** רטט קל בטלפון בפעולות ובסיום פרק */
  haptics: boolean;
  /** מיקוד אוטומטי בתיבות חיפוש/שאלה בכניסה לדף */
  autoFocus: boolean;
  /** מספור הקטעים/הפסוקים: אותיות (א, ב…) או ספרות (1, 2…) */
  numerals?: "hebrew" | "digits";
  /** מצב "קריאה בציבור": אותיות גדולות במיוחד וטקסט ממורכז */
  publicReading?: boolean;
  /** תצוגה נקייה צפופה */
  compact?: boolean;
  /** סימון קטעים שכבר נקראו (נקודה ליד המספר) */
  readDots?: boolean;
  /** קול ההקראה (שם מתוך המכשיר; ריק = הקול העברי הראשון) */
  ttsVoice?: string;
  /** הפסקה בין קטעים בהקראה (שניות) */
  ttsPause?: number;
  /** בסוף ההקראה — מעבר לפרק הבא והמשך הקראה */
  /** מבחנים בלי הגבלת זמן */
  noLimit?: boolean;
  /** ניגודיות גבוהה לכל אזור בנפרד */
  hcText?: boolean;
  hcMenu?: boolean;
  hcSide?: boolean;
  ttsAutoNext?: boolean;
  /** שאלה ותשובה בגובה קול שונה */
  ttsTwo?: boolean;
  /** מהירות הקראה נפרדת לפירושים */
  ttsCommentRate?: number;
  /** סימני מבנה בגמרא ("תנו רבנן", "איבעיא להו", "תיובתא") */
  talmudMarks?: boolean;
  /** ראשי תיבות ומילים ארמיות — פירוש בריחוף */
  gloss?: boolean;
  /** פענוח רש״י: גרסה קריאה (ראשי תיבות מורחבים, ארמית מתורגמת) מתחת לכל פירוש של רש״י */
  rashiPlain?: boolean;
  /** סימון שמות חכמים (תנאים ואמוראים) בטקסט המקור */
  sages?: boolean;
  /** צביעת שמות אנשים ומקומות בתנ״ך */
  names?: boolean;
  /** סימון צורות שמופיעות פעם אחת בתנ״ך */
  rare?: boolean;
  /** הקראה בהברה אשכנזית (ת בלי דגש ← ס) */
  ttsAshkenazi?: boolean;
  /** שכבת ביאור שטיינזלץ מתחת לכל קטע */
  steinsaltz?: boolean;
  /** תרגום (אונקלוס/יונתן) בשורה מתחת לפסוק */
  targumLine?: boolean;
  /** סינון גלובלי של המפרשים: הכל / רק ראשונים / רק אחרונים */
  eraOnly?: "all" | "RISHONIM" | "ACHARONIM";
  /** צד חלונית העומק במחשב ורוחבה (פיקסלים) */
  depthSide?: "end" | "start";
  depthWidth?: number;
  /** מצב שינון: המילים מוסתרות ונחשפות בלחיצה */
  memorize?: boolean;
  /** הדגשת מילות הקטע בתוך הפירושים */
  verseWords?: boolean;
  /** הקראת מפרש נבחר אחרי כל קטע (שם באנגלית, ריק = בלי) */
  ttsCommentator?: string;
  /** כתוביות גדולות בזמן הקראה */
  captions?: boolean;
  /** טעמי המקרא בצבע עדין (רק עם ניקוד וטעמים מלא) */
  teamimColor?: boolean;
  /** רוחב עמודת הטקסט במרכז צורת הדף (יחס, 1.2–2.4) */
  dafCenter?: number;
  /** בחירת מפרשי צורת הדף (שמות באנגלית) */
  dafPick?: { inner?: string; outer?: string; third?: string };
  /** עין משפט, מסורת הש״ס ותורה אור מתחת לצורת הדף */
  margins?: boolean;
  /** ספר פתוח: הפרק הבא ליד הנוכחי במסך רחב */
  openBook?: boolean;
  /** כותרת נסתרת לכל קטע — ניווט לפי כותרות בקורא מסך */
  segHeadings?: boolean;
  /** גודל הדף בצורת הדפוס, נייר ישן, ועמודות פשוטות במקום צורת הדפוס */
  dafSize?: "big" | "mid" | "pocket";
  dafPaper?: boolean;
  dafCols?: boolean;
  /** מפרשים חיים בשני שולי הטקסט */
  living?: boolean;
  /** הגמרא כשיחה: שם הדובר בצד, שאלה ותשובה בגוון ובהזחה */
  talk?: boolean;
  /** הדף שפתוח במסך המפוצל */
  split?: string;
  /** מספרי שורות בצורת הדף, כל חמש שורות */
  dafLines?: boolean;
  /** התרגום האנגלי ליד המקור במקום מתחתיו (במסך רחב) */
  englishSide?: boolean;
  /** שליטה במתג אחד: שניות לכל פקד; 0 = כבוי */
  switchScan?: number;
  /** שם אישי לכל צבע הדגשה ("קושיות", "הלכה") */
  hlLabels?: Partial<Record<HighlightColor, string>>;
  /** קיצורי מקלדת שהוחלפו: פעולה → מקש */
  keys?: Record<string, string>;
  /** המפרשים שמוצגים בתצוגה הרציפה (ריק = כולם) */
  contPick?: string[];
  /** כפל נוסף לגודל הפירושים בטלפון בלבד (0.8–1.5) */
  mobileCommentScale?: number;
  /** מצב קריאה ידידותי לדיסלקציה: ריווח מילים ואותיות, בלי יישור, שורות קצרות */
  dyslexia?: boolean;
  /** הגדלת מילה בריחוף */
  magnify?: boolean;
  /** מצב מינימלי: בלי עיטורים ואנימציות רקע */
  minimal?: boolean;
  /** מצב פשוט: פחות כפתורים במסך הלימוד */
  simple?: boolean;
  /** כפתורים צפים בצד ימין (לברירת המחדל: שמאל) */
  floatSide?: "left" | "right";
  /** מראה הפוך לשמאליים: גם הכותרת, הסרגל התחתון וחלונית המפרשים */
  lefty?: boolean;
  /** הצעה להפסקה אחרי כך וכך דקות קריאה; 0 = כבוי */
  breakMin?: number;
  /** חיסכון בגלישה: בלי ציורי הנוף בראש הדפים */
  dataSaver?: boolean;
  /** מרקם קלף עתיק ברקע (בערכת הקלף) */
  parchment?: boolean;
  dropCap?: boolean;
  /** דף בית קצר למי שחוזר בכל יום */
  shortHome?: boolean;
  shabbatTheme?: boolean;
  hcTheme?: boolean;
  aaa?: boolean;
  /** שחור מלא למסכי OLED, במצב לילה */
  oled?: boolean;
  /** שחור-לבן בלי תנועה, למסך נייר אלקטרוני */
  eink?: boolean;
  pocket?: boolean;
  /** מסגרת דף מעוטרת סביב הטקסט */
  frame?: boolean;
  /** צליל עדין בלחיצה על כפתורים */
  clickSound?: boolean;
  /** רקע שמשתנה בעדינות לפי שעות היום */
  hourTint?: boolean;
  /** גוון עונתי לפי הלוח העברי (חגים, בין המצרים) */
  seasonal?: boolean;
  /** מצבי קריאה במסך הלימוד (components/study/ReadingModes) */
  lens?: "candle" | "attention";
  place?: "library" | "kotel" | "desert" | "cave";
  glow?: boolean;
  rowTint?: boolean;
  marginNums?: boolean;
  minimap?: boolean;
  sun?: boolean;
  autoHide?: boolean;
  /** בלי שאלת הפתיחה והתקציר בראש פרק */
  hideBrief?: boolean;
  /** הניקוד בגוון רך מהאותיות */
  softNikud?: boolean;
  /** עוצמת התנועה: מלאה או עדינה (הכיבוי ב-motion) */
  motionLevel?: "full" | "gentle";
  /** הבהירות יורדת בהדרגה בערב */
  dusk?: boolean;
  /** במצב לילה, משעה 17 עד 21: גוון סגול וכתום */
  twilight?: boolean;
  /** שמע, עשרת הדיברות ושירת הים בכתב סת״ם (פועל אם לא כיבו) */
  stam?: boolean;
  /** ההערות האישיות בכתב יד (פועל אם לא כיבו) */
  handNotes?: boolean;
  /** יד אחת: הלשוניות וכלי הלימוד בתחתית המסך */
  oneHand?: boolean;
  /** החלקה שמאלה בטלפון: פתיחת המפרשים של הקטע, או מעבר לקטע הקודם */
  swipe?: "comments" | "move";
  /** צבע האייקון של האתר המותקן */
  appIcon?: "blue" | "gold" | "olive" | "wine";
  /** צלילים רכים: דפדוף וסיום פרק */
  softSounds?: boolean;
  /** זכוכית מגדלת עגולה שעוקבת אחרי הסמן או האצבע */
  roundLens?: boolean;
  /** סמן העכבר בצורת יד מצביעה */
  handCursor?: boolean;
  /** מצב טלוויזיה: ניווט בחיצים ובשלט בכל האתר */
  tv?: boolean;
  /** הציור שבראש הדף זז עם הטיית הטלפון */
  tilt?: boolean;
  /** כפתורים שגדלים כשמפספסים אותם */
  adaptTap?: boolean;
  /** סרגל תחתון שמצטמצם לנקודה בזמן קריאה */
  dotBar?: boolean;
}

/** תווית הקטע לפי הגדרת המספור */
export const segNumLabel = (s: { n: number; label: string }, st: Pick<ReaderSettings, "numerals">) => (st.numerals === "digits" ? String(s.n) : s.label);

export const DEFAULT_SETTINGS: ReaderSettings = { stam: true, handNotes: true, scale: 1, leading: 1.9, nikud: "full", english: false, font: "serif", rashi: false, width: "normal", justify: true, numbers: true, badges: true, contrast: false, motion: true, commentScale: 1, dictionary: false, ttsRate: 0.9, godName: "plain", letterSpacing: 0, ruler: false, warm: false, autoNight: false, accent: "blue", gilt: "gold", uiScale: 1, celebrate: true, toastLong: false, uiFont: "heebo", colorblind: false, bigTargets: false, haptics: true, autoFocus: true, numerals: "hebrew", publicReading: false, compact: false, readDots: true, ttsVoice: "", ttsPause: 0, ttsAutoNext: false, ttsTwo: false, noLimit: false, hcText: false, hcMenu: false, hcSide: false, ttsCommentRate: 1, talmudMarks: true, gloss: true, rashiPlain: true, sages: true, names: false, rare: false, ttsAshkenazi: false, steinsaltz: false,targumLine: false, eraOnly: "all", depthSide: "end", depthWidth: 440, memorize: false, verseWords: false, ttsCommentator: "", captions: false, dyslexia: false, magnify: false, minimal: false, simple: false, parchment: false, frame: false, clickSound: false, hourTint: false, seasonal: false, teamimColor: false, dropCap: false, shortHome: false, shabbatTheme: false, hcTheme: false, aaa: false, pocket: false, dafCenter: 1.7, mobileCommentScale: 1, margins: true, openBook: false, segHeadings: false, dafLines: false, englishSide: false, switchScan: 0, swipe: "comments", appIcon: "blue", softSounds: true, adaptTap: true, dotBar: true, tilt: true };

/** לכל אירוע רטט משלו: נגיעה קצרה, סימנייה כפולה, סיום עולה, וטעות ארוכה */
export const BUZZ = { tap: 10, mark: [14, 50, 14], done: [20, 40, 30, 40, 70], bad: [90, 60, 90], off: 24 } as const;
export const buzz = (k: keyof typeof BUZZ) => haptic(BUZZ[k] as number | number[]);

/** רטט קצר (אם הופעל בהגדרות ונתמך במכשיר) */
export function haptic(pattern: number | number[] = 15): void {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator && settingsStore.get().haptics) navigator.vibrate(pattern);
  } catch {
    /* לא נתמך */
  }
}

export const settingsStore = createLocalStore<ReaderSettings>("sefer:reader", DEFAULT_SETTINGS);

/** הסרת טעמים או ניקוד מ-HTML (התגיות הן ASCII, לכן בטוח לפעול על כל המחרוזת) */
export function applyNikud(html: string, mode: NikudMode): string {
  if (mode === "full") return html;
  if (mode === "hard") return partialNikud(html.replace(/[\u0591-\u05AF\u05BD]/g, ""));
  // טעמים: U+0591–U+05AF, מתג U+05BD; פסק U+05C0 נשאר כרווח
  const noTeamim = html.replace(/[֑-ֽ֯]/g, "");
  if (mode === "no-teamim") return noTeamim;
  // ניקוד: U+05B0–U+05BC, U+05BF, U+05C1–U+05C2, U+05C4–U+05C5, U+05C7
  return noTeamim.replace(/[ְ-ׇּֿׁׂׅׄ]/g, "");
}

/** שם הוי״ה (גם מנוקד/מוטעם) → ה׳ או ד׳ */
export function applyDivineName(html: string, mode: ReaderSettings["godName"]): string {
  if (mode === "plain" || !mode) return html;
  return html.replace(/י[֑-ׇ]*ה[֑-ׇ]*ו[֑-ׇ]*ה[֑-ׇ]*(?![א-ת])/g, mode === "dalet" ? "ד׳" : "ה׳");
}

// ---------------------------------------------------------------------------
// הערות והדגשות
// ---------------------------------------------------------------------------

export type HighlightColor = "sun" | "mint" | "sky" | "pink" | "peach" | "lilac" | "stone" | "rose";
export const HIGHLIGHT_COLORS: { id: HighlightColor; label: string; css: string }[] = [
  { id: "sun", label: "צהוב", css: "var(--hl-sun)" },
  { id: "mint", label: "ירוק", css: "var(--hl-mint)" },
  { id: "sky", label: "תכלת", css: "var(--hl-sky)" },
  { id: "pink", label: "ורוד", css: "var(--hl-pink)" },
  { id: "peach", label: "כתום", css: "var(--hl-peach)" },
  { id: "lilac", label: "סגול", css: "var(--hl-lilac)" },
  { id: "stone", label: "אפור", css: "var(--hl-stone)" },
  { id: "rose", label: "אדום", css: "var(--hl-rose)" },
];

/** שם הצבע: השם האישי אם ניתן, אחרת שם הצבע */
export const highlightLabel = (id: HighlightColor | undefined, st: Pick<ReaderSettings, "hlLabels">): string => (id && st.hlLabels?.[id]?.trim()) || HIGHLIGHT_COLORS.find((c) => c.id === id)?.label || "";

export interface SegmentNote {
  /** מראה מקום מלא של הקטע ב-Sefaria, למשל "Berakhot 2a:3" */
  ref: string;
  urlRef: string;
  segment: number;
  heRef: string;
  /** תחילת הטקסט (לתצוגה ברשימת ההערות) */
  excerpt: string;
  color?: HighlightColor;
  note?: string;
  updatedAt: number;
}

export const notesStore = createLocalStore<Record<string, SegmentNote>>("sefer:notes", {}, (raw) =>
  raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, SegmentNote>) : {},
);

export function updateNote(n: Omit<SegmentNote, "updatedAt">): void {
  notesStore.set((all) => {
    const next = { ...all };
    if (!n.color && !n.note?.trim()) delete next[n.ref];
    else next[n.ref] = { ...n, note: n.note?.trim() || undefined, updatedAt: Date.now() };
    return next;
  });
}

export function notesToMarkdown(notes: SegmentNote[]): string {
  const lines = ["# ההערות שלי — ספר הקודש", ""];
  for (const n of notes.sort((a, b) => a.ref.localeCompare(b.ref, "en", { numeric: true }))) {
    lines.push(`## ${n.heRef}`, "", `> ${n.excerpt}`, "");
    if (n.note) lines.push(n.note, "");
  }
  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// דף מקורות
// ---------------------------------------------------------------------------

export interface SheetItem {
  id: string;
  kind: "source" | "comment" | "text";
  /** מראה מקום ב-Sefaria (למקור/פירוש) */
  ref?: string;
  heRef?: string;
  /** תוכן שמור (HTML מנוקה) — כדי שהדף יעבוד גם בלי רשת */
  html: string;
  /** כותרת קטנה: שם המפרש וכו׳ */
  title?: string;
  /** הערת המוסר */
  note?: string;
  /** תמונה (data URL מוקטן) — בבלוק טקסט */
  image?: string;
}

export interface SourceSheet {
  title: string;
  author: string;
  items: SheetItem[];
  /** תצוגה בשני טורים (גם בהדפסה) */
  columns?: 1 | 2 | 3;
  /** מספור המקורות: 1,2,3 / א,ב,ג / בלי */
  numbering?: "num" | "he" | "none";
}

export const sheetStore = createLocalStore<SourceSheet>("sefer:sheet", { title: "דף מקורות", author: "", items: [] });

/** הוספה לדף המקורות; at = מיקום (אינדקס) בדף, ברירת מחדל בסוף */
export function addToSheet(item: Omit<SheetItem, "id">, at?: number): void {
  sheetStore.set((s) => {
    if (item.ref && s.items.some((i) => i.ref === item.ref && i.kind === item.kind)) return s;
    const items = [...s.items];
    const it = { ...item, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` };
    items.splice(at === undefined ? items.length : Math.max(0, Math.min(items.length, at)), 0, it);
    return { ...s, items };
  });
}
