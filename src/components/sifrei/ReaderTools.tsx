"use client";

import { useEffect, useState } from "react";
import { entryKey, saveLast, savePos, sifreiReadStore, toggleMark } from "@/lib/sifrei-reading";

/** סימנייה + שמירת מקום הקריאה + "חזרה למקום שעצרת" — ביחידת קריאה אחת */
export default function ReaderTools({ code, unit, title, bookHe }: { code: string; unit: string; title: string; bookHe: string }) {
  const st = sifreiReadStore.use();
  const [resumePct, setResumePct] = useState<number | null>(null);
  const key = entryKey({ code, unit });
  const marked = st.marks.some((m) => entryKey(m) === key);

  useEffect(() => {
    saveLast({ code, unit, title, bookHe });
    const saved = sifreiReadStore.get().pos[key];
    if (saved && saved >= 5 && saved < 97) setResumePct(saved);
    let t: ReturnType<typeof setTimeout> | null = null;
    const onScroll = () => {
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
      <button
        type="button"
        onClick={() => toggleMark({ code, unit, title, bookHe })}
        aria-pressed={marked}
        className={`press rounded-xl border-2 px-4 py-2 text-sm font-semibold ${marked ? "border-gold bg-accent-soft text-gold" : "border-line bg-surface hover:border-accent"}`}
      >
        {marked ? "★ שמור בסימניות" : "☆ הוסף סימנייה"}
      </button>
      {resumePct !== null && (
        <button type="button" onClick={resume} className="press rounded-xl border-2 border-accent bg-accent-soft px-4 py-2 text-sm font-bold text-accent" data-resume>
          ↧ המשך מהמקום שעצרת ({resumePct}%)
        </button>
      )}
    </div>
  );
}
