// קישורי שיתוף ישירים (וואטסאפ, טלגרם, מייל), טקסט מעוצב, הקדשה וכרטיסי ברכה — פונקציות טהורות

export interface ShareParts {
  heRef: string;
  plain: string;
  url: string;
  /** "לעילוי נשמת…" / "לרפואת…" / חופשי */
  dedication?: string;
  /** שורת פתיחה אישית ("שלום דוד,") */
  greeting?: string;
}

/** מקצר טקסט ארוך בגבול מילה */
export function clip(s: string, max = 400): string {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 30))}…`;
}

/** הודעה מעוצבת בסגנון וואטסאפ (*מודגש*, _נטוי_) — טלגרם ומייל מקבלים גרסה בלי סימני העיצוב */
export function shareMessage(p: ShareParts, styled = true): string {
  const b = (s: string) => (styled ? `*${s}*` : s);
  const i = (s: string) => (styled ? `_${s}_` : s);
  const lines = [
    p.greeting?.trim(),
    `📖 ${b(p.heRef)}`,
    "",
    `"${clip(p.plain)}"`,
    p.dedication?.trim() ? `\n🕯️ ${i(p.dedication.trim())}` : undefined,
    "",
    `ללמוד עוד: ${p.url}`,
  ];
  return lines.filter((l) => l !== undefined).join("\n").replace(/\n{3,}/g, "\n\n");
}

export function whatsappHref(msg: string): string {
  return `https://wa.me/?text=${encodeURIComponent(msg)}`;
}

export function telegramHref(url: string, msg: string): string {
  // טלגרם מוסיף את הקישור בעצמו — מורידים אותו מהטקסט
  const text = msg.replace(/\n*ללמוד עוד: .*$/, "");
  return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
}

export function mailHref(subject: string, body: string): string {
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** הקדשות מוכנות */
export const DEDICATIONS = ["לעילוי נשמת ", "לרפואת ", "להצלחת ", "לזכות "] as const;

/** כרטיסי ברכה — כותרת עליונה בתמונה */
export const GREETING_CARDS: { id: string; label: string; banner: string }[] = [
  { id: "shana", label: "ראש השנה", banner: "שנה טובה ומתוקה" },
  { id: "chag", label: "חג שמח", banner: "חג שמח" },
  { id: "shabbat", label: "שבת שלום", banner: "שבת שלום ומבורך" },
  { id: "mazal", label: "מזל טוב", banner: "מזל טוב!" },
  { id: "birthday", label: "יום הולדת", banner: "יום הולדת שמח" },
  { id: "refua", label: "רפואה שלמה", banner: "רפואה שלמה" },
  { id: "siyum", label: "סיום", banner: "הדרן עלך!" },
];
