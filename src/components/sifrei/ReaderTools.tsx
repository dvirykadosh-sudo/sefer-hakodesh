"use client";

import { useEffect, useState } from "react";
import { entryKey, saveLast, savePos, sifreiReadStore, toggleMark } from "@/lib/sifrei-reading";

/** סימנייה + שמירת מקום הקריאה + "חזרה למקום שעצרת" — ביחידת קריאה אחת */
export default function ReaderTools({ code, unit, title, bookHe }: { code: string; unit: string; title: string; bookHe: string }) {
  const st = sifreiReadStore.use();
  const [resumePct, setResumePct] = useState<number | null>(null);
  const [pct, setPct] = useState(0);
  const key = entryKey({ code, unit });
  const marked = st.marks.some((m) => entryKey(m) === key);

  useEffect(() => {
    saveLast({ code, unit, title, bookHe });
    const saved = sifreiReadStore.get().pos[key];
    if (saved && saved >= 5 && saved < 97) setResumePct(saved);
    let t: ReturnType<typeof setTimeout> | null = null;
    const onScroll = () => {
      const hh = document.documentElement;
      const mx = hh.scrollHeight - window.innerHeight;
      setPct(mx > 0 ? Math.min(100, Math.max(0, (window.scrollY / mx) * 100)) : 0);
      if (t) return;
      t = setTimeout(() => {
        t = null;
        const h = document.documentElement;
        const max = h.scrollHeight - window.innerHeight;
        if (max > 0) savePos({ code, unit }, (window.scrollY / max) * 100);
      }, 400);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (t) clearTimeout(t);
    };
  }, [code, unit, title, bookHe, key]);

  const resume = () => {
    const h = document.documentElement;
    window.scrollTo({ top: ((h.scrollHeight - window.innerHeight) * (resumePct ?? 0)) / 100 });
    setResumePct(null);
  };

  return (
    <div className="sifrei-noprint mt-3 flex flex-wrap items-center justify-center gap-2" data-reader-tools>
      <div className="fixed inset-x-0 top-0 z-50 h-1 bg-transparent print:hidden" aria-hidden="true"><div className="h-full bg-gold transition-[width] duration-150" style={{ width: `${pct}%` }} /></div>
      <button
        type="button"
        onClick={() => toggleMark({ code, unit, title, bookHe })}
        aria-pressed={marked}
        className={`press rounded-xl border-2 px-4 py-2 text-sm font-semibold ${marked ? "border-gold bg-accent-soft text-gold" : "border-line bg-surface hover:border-accent"}`}
      >
        {marked ? "★ שמור בסימניות" : "☆ הוסף סימנייה"}
      </button>
      <button type="button" onClick={() => window.print()} className="press rounded-xl border-2 border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-accent">🖨️ הדפס</button>
      {resumePct !== null && (
        <button type="button" onClick={resume} className="press rounded-xl border-2 border-accent bg-accent-soft px-4 py-2 text-sm font-bold text-accent" data-resume>
          ↧ המשך מהמקום שעצרת ({resumePct}%)
        </button>
      )}
    </div>
  );
}
