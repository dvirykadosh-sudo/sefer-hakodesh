"use client";

const ROWS = [
  ["ק", "ר", "א", "ט", "ו", "ן", "ם", "פ"],
  ["ש", "ד", "ג", "כ", "ע", "י", "ח", "ל", "ך", "ף"],
  ["ז", "ס", "ב", "ה", "נ", "מ", "צ", "ת", "ץ"],
];

/** מקלדת עברית על המסך — למי שאין לו פריסה עברית במחשב. לוחצים על אות והיא נכנסת לתיבה */
export default function HebrewKeyboard({ onKey }: { onKey: (k: string) => void }) {
  const key = "press min-w-8 rounded-lg border border-line bg-surface px-2 py-1.5 font-serif text-base hover:border-gold hover:text-gold";
  return (
    <div role="group" aria-label="מקלדת עברית" className="animate-pop mt-2 space-y-1.5 rounded-2xl border border-gold/40 bg-surface-2 p-2" data-heb-keyboard dir="rtl">
      {ROWS.map((row, i) => (
        <div key={i} className="flex flex-wrap justify-center gap-1">
          {row.map((k) => (
            <button key={k} type="button" className={key} onClick={() => onKey(k)} aria-label={`האות ${k}`}>
              {k}
            </button>
          ))}
        </div>
      ))}
      <div className="flex justify-center gap-1">
        <button type="button" className={`${key} px-3 text-sm`} onClick={() => onKey("״")} aria-label="גרשיים">
          ״
        </button>
        <button type="button" className={`${key} w-40 text-sm`} onClick={() => onKey(" ")}>
          רווח
        </button>
        <button type="button" className={`${key} px-3 text-sm`} onClick={() => onKey("\b")} aria-label="מחיקת אות">
          ⌫
        </button>
      </div>
    </div>
  );
}

/** מחיל לחיצת מקש וירטואלי על מחרוזת ("\b" מוחק אות אחרונה) */
export function applyVirtualKey(value: string, k: string): string {
  return k === "\b" ? value.slice(0, -1) : value + k;
}
