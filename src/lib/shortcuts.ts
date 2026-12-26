// קיצורי המקלדת של מסך הלימוד, עם אפשרות להחליף מקש. פונקציות טהורות.

export const STUDY_KEYS: [key: string, label: string][] = [
  ["j", "הקטע הבא (גם חץ למטה)"],
  ["k", "הקטע הקודם (גם חץ למעלה)"],
  ["n", "הפרק או העמוד הבא"],
  ["p", "הפרק או העמוד הקודם"],
  ["s", "סימון קטע חשוב"],
  ["b", "סימנייה"],
  ["c", "העתקת הקטע"],
  ["l", "העתקת קישור"],
  ["i", "תמונת שיתוף"],
  ["r", "הקראה"],
  ["z", "מצב ריכוז"],
  ["f", "מסך מלא"],
  ["v", "כרטיסיות"],
  ["g", "קפיצה לקטע"],
  ["e", "תרגום אנגלי"],
  ["d", "מעבר אל הפירושים"],
  ["t", "ערכת נושא"],
  ["[", "פתיחה וסגירה של הניווט"],
];
/** מקשים שאי אפשר לתפוס: ניווט, חיפוש ועזרה */
const RESERVED = new Set(["/", "?", "1", "2", "3", "+", "=", "-", " ", "Tab", "Enter", "Escape", "Home", "End"]);

export type KeyMap = Record<string, string>;

/** המקש שנלחץ → המקש הקנוני של הפעולה. מקש שהוחלף ואינו בשימוש חדש — לא עושה כלום ("") */
export function resolveKey(pressed: string, custom: KeyMap | undefined): string {
  if (!custom) return pressed;
  const hit = Object.entries(custom).find(([, k]) => k === pressed);
  if (hit) return hit[0];
  return custom[pressed] ? "" : pressed;
}

/** החלפת מקש. מחזיר את המפה החדשה, או הודעה למה אי אפשר */
export function remapKey(custom: KeyMap | undefined, action: string, key: string): { map: KeyMap } | { error: string } {
  const k = key.length === 1 ? key.toLowerCase() : key;
  if (k.length !== 1 || RESERVED.has(k)) return { error: "המקש הזה שמור לאתר או לדפדפן" };
  const next = { ...custom };
  if (k === action) {
    delete next[action];
    return { map: next };
  }
  const taken = STUDY_KEYS.find(([a]) => a !== action && (custom?.[a] ?? a) === k);
  if (taken) return { error: `המקש ״${k}״ כבר משמש ל${taken[1]}` };
  next[action] = k;
  return { map: next };
}
