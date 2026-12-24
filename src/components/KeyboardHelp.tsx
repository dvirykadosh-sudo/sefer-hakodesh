"use client";

import { useEffect, useRef, useState } from "react";

import Link from "next/link";
import { settingsStore } from "@/lib/reader";

const GROUPS: { title: string; keys: [string[], string][] }[] = [
  {
    title: "📖 מסך הלימוד",
    keys: [
      [["↓", "j"], "הקטע הבא"],
      [["↑", "k"], "הקטע הקודם"],
      [["Home"], "הקטע הראשון"],
      [["End"], "הקטע האחרון"],
      [["n"], "הפרק / הדף הבא"],
      [["p"], "הפרק / הדף הקודם"],
      [["1"], "תצוגה נקייה"],
      [["2"], "תצוגה רציפה"],
      [["3"], "צורת הדף"],
      [["+", "-"], "הגדלה / הקטנה של הטקסט"],
      [["/", "Ctrl+F"], "חיפוש בדף"],
      [["Enter", "Shift+Enter"], "התוצאה הבאה / הקודמת בחיפוש"],
      [["g"], "קפיצה לקטע לפי מספר"],
      [["r"], "הקראה / עצירה"],
      [["c"], "העתקת הקטע עם מראה המקום"],
      [["l"], "העתקת קישור לקטע"],
      [["b"], "סימנייה לקטע"],
      [["z"], "מצב ריכוז — רק הטקסט"],
      [["f"], "מסך מלא"],
      [["e"], "תרגום אנגלי"],
      [["["], "קיפול / פתיחת הניווט"],
      [["t"], "ערכת הנושא הבאה"],
      [["s"], "סימון הקטע בכוכב (לחזרה)"],
      [["i"], "תמונת שיתוף של הקטע"],
    ],
  },
  {
    title: "🖱️ עכבר ומגע",
    keys: [
      [["לחיצה כפולה על מילה"], "פירוש המילה במילון"],
      [["לחיצה על קטע"], "המפרשים, המחלוקות והקישורים שלו"],
      [["החלקה ימינה / שמאלה"], "הקטע הבא / הקודם (בטלפון)"],
      [["מעבר עכבר בצורת הדף"], "הדגשת הקטע והפירושים עליו"],
      [["סימון טקסט"], "עוגן להצעת מחלוקת"],
    ],
  },
  {
    title: "✨ בכל מקום",
    keys: [
      [["Ctrl+K"], "שאל — חלון צף מכל דף (בעמוד שאל: מיקוד בשדה)"],
      [["?"], "החלון הזה"],
      [["/"], "חיפוש (מחוץ למסך הלימוד)"],
      [["g h"], "דף הבית (g ואז h, מחוץ למסך הלימוד)"],
      [["g s"], "ספרי הקודש"],
      [["g d"], "מחלוקות"],
      [["g y"], "הלכה יומית"],
      [["→", "←"], "בהלכה יומית: אתמול / מחר"],
      [["Alt+↓", "Alt+↑"], "הכותרת הבאה / הקודמת בדף"],
      [["Esc"], "סגירת חלונות וחלוניות"],
    ],
  },
];

/** חלון קיצורי מקלדת — נפתח ב-"?" מכל דף */
export default function KeyboardHelp() {
  const custom = settingsStore.use().keys;
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<Element | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (e.altKey && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        // ניווט בין כותרות (כמו בקורא מסך): ממקד את הכותרת הבאה/הקודמת שנראית בדף
        const hs = [...document.querySelectorAll<HTMLElement>("main h1, main h2, main h3")].filter((h) => h.offsetParent !== null);
        if (!hs.length) return;
        e.preventDefault();
        const y = (el: Element) => el.getBoundingClientRect().top;
        const cur = document.activeElement && hs.includes(document.activeElement as HTMLElement) ? hs.indexOf(document.activeElement as HTMLElement) : -1;
        let next: HTMLElement | undefined;
        if (cur >= 0) next = hs[cur + (e.key === "ArrowDown" ? 1 : -1)];
        else next = e.key === "ArrowDown" ? hs.find((h) => y(h) > 8) : [...hs].reverse().find((h) => y(h) < -8);
        if (!next) return;
        if (!next.hasAttribute("tabindex")) next.setAttribute("tabindex", "-1");
        next.focus({ preventScroll: true });
        next.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        return;
      }
      if (e.key === "?") {
        e.preventDefault();
        lastFocus.current = document.activeElement;
        setOpen((o) => !o);
      } else if (e.key === "Escape") setOpen(false);
    };
    const onOpen = () => {
      lastFocus.current = document.activeElement;
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("sefer:keyboard-help", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("sefer:keyboard-help", onOpen);
    };
  }, []);

  useEffect(() => {
    if (open) closeRef.current?.focus();
    else if (lastFocus.current instanceof HTMLElement) lastFocus.current.focus();
  }, [open]);

  if (!open) return null;
  return (
    <div className="no-print fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="kbd-title"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          // מלכודת מיקוד: כפתור הסגירה והקישור להגדרות
          if (e.key !== "Tab") return;
          e.preventDefault();
          const link = e.currentTarget.querySelector("a");
          (document.activeElement === closeRef.current ? link : closeRef.current)?.focus();
        }}
        className="animate-pop scrollbar-thin max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-line bg-surface p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="kbd-title" className="font-serif text-2xl font-bold">
            ⌨️ קיצורי מקלדת
          </h2>
          <button ref={closeRef} onClick={() => setOpen(false)} className="press rounded-full border-2 border-line px-3 py-1 text-sm hover:border-accent">
            סגירה (Esc)
          </button>
        </div>
        <p className="mb-3 text-sm text-muted">
          אפשר להחליף מקשים ב<Link href="/settings#st-keys" onClick={() => setOpen(false)} className="text-accent underline">הגדרות</Link>.
        </p>
        <div className="grid gap-5 sm:grid-cols-2">
          {GROUPS.map((g) => (
            <section key={g.title} className={g.keys.length > 6 ? "sm:row-span-2" : ""}>
              <h3 className="mb-2 font-semibold">{g.title}</h3>
              <dl className="space-y-1.5 text-sm">
                {g.keys.map(([keys, what]) => (
                  <div key={what} className="flex items-center justify-between gap-3">
                    <dt className="flex flex-wrap gap-1">
                      {keys.map((k0) => (g === GROUPS[0] && custom?.[k0]) || k0).map((k) => (
                        <kbd key={k} className={`rounded-md border border-b-2 border-line bg-bg px-1.5 py-0.5 text-xs ${/^[\x20-\x7E↑↓]+$/.test(k) ? "font-mono" : "font-sans"}`} dir={/^[\x20-\x7E↑↓]+$/.test(k) ? "ltr" : "rtl"}>
                          {k}
                        </kbd>
                      ))}
                    </dt>
                    <dd className="text-muted">{what}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
