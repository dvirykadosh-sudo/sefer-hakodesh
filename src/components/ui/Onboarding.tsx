"use client";

import Icon from "@/components/ui/Icon";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const KEY = "sefer:onboarded";
const STEPS = [
  { icon: "📚", title: "ברוכים הבאים לספר הקודש", text: "תנ״ך, משנה, תלמוד, מדרש והלכה — עם המפרשים הקלאסיים ומפת מחלוקות לפי מפרש, הכול בעברית." },
  { icon: "⚖️", title: "מפת המחלוקות", text: "במסך הלימוד לוחצים על ״מחלוקות״ ורואים בבת אחת מי אומר מה, ובמה הם חלוקים." },
  { icon: "📖", title: "ספרי הקודש והלכה יומית", text: "ספרי עיון לכל פרק ופרשה, עם סימניות, המשך קריאה והורדת PDF. ובעמוד ״הלכה יומית״ — ההלכה של היום." },
  { icon: "⌨️", title: "קיצורים נוחים", text: "Ctrl+K לשאלה מכל מקום, ?‎ לרשימת הקיצורים, וסרגל הכלים התחתון () למצב קריאה ממוקד." },
];

/** סיור קצר בביקור הראשון בדף הבית — פעם אחת בלבד, אפשר לדלג (Esc) */
export default function Onboarding() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (path !== "/") return;
    try {
      if (!localStorage.getItem(KEY)) setOpen(true);
    } catch {}
  }, [path]);
  useEffect(() => { if (open) btn.current?.focus(); }, [open, i]);
  const close = () => {
    setOpen(false);
    try { localStorage.setItem(KEY, "1"); } catch {}
  };
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  if (!open) return null;
  const s = STEPS[i];
  const last = i === STEPS.length - 1;
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-black/50 p-4" data-onboarding>
      <div role="dialog" aria-modal="true" aria-labelledby="ob-title" className="w-full max-w-md rounded-3xl p-6 text-center">
        <div className="text-5xl" aria-hidden><Icon name={s.icon} /></div>
        <h2 id="ob-title" className="mt-3 font-serif text-2xl font-bold">{s.title}</h2>
        <p className="mt-2 leading-relaxed text-ink">{s.text}</p>
        <div className="mt-4 flex justify-center gap-1.5" aria-hidden>
          {STEPS.map((_, k) => <span key={k} className={`h-1.5 w-6 rounded-full ${k === i ? "bg-gold" : "bg-line"}`} />)}
        </div>
        <div className="mt-5 flex justify-center gap-2">
          <button type="button" onClick={close} className="press rounded-xl border border-line px-4 py-2 text-sm font-semibold text-muted hover:border-accent">דלג</button>
          <button ref={btn} type="button" onClick={() => (last ? close() : setI(i + 1))} className="press rounded-xl border border-accent bg-accent-soft px-5 py-2 text-sm font-bold text-accent">{last ? "בואו נתחיל" : "הבא ›"}</button>
        </div>
      </div>
    </div>
  );
}
