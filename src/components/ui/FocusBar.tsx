"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cycleTheme } from "@/components/ThemeSwitcher";

const KEY = "sefer:focus-read";
const SCALE_KEY = "sefer:read-scale";

/** סרגל תחתון לקריאה ביד אחת (מובייל) + מצב קריאה ממוקד (מסתיר כותרת/פוטר/פירורים). מוצג רק בדפי קריאה */
export default function FocusBar() {
  const path = usePathname() ?? "/";
  const reading = /^\/sifrei\/[^/]+\/[^/]+/.test(path) || path.startsWith("/study/") || path.startsWith("/halacha");
  const [focus, setFocus] = useState(false);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    try {
      setFocus(localStorage.getItem(KEY) === "1");
      const s = Number(localStorage.getItem(SCALE_KEY));
      if (s >= 0.85 && s <= 1.6) setScale(s);
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("focus-read", reading && focus);
    document.documentElement.style.setProperty("--read-scale", String(scale));
    try {
      localStorage.setItem(KEY, focus ? "1" : "0");
      localStorage.setItem(SCALE_KEY, String(scale));
    } catch {}
    return () => document.documentElement.classList.remove("focus-read");
  }, [focus, scale, reading]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && document.documentElement.classList.contains("focus-read")) setFocus(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  if (!reading) return null;
  const btn = "press grid h-11 min-w-11 place-items-center rounded-2xl border border-line bg-surface px-3 text-base font-bold hover:border-gold";
  return (
    <div className="focus-bar no-print fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-2" role="region" aria-label="סרגל קריאה" data-focus-keep data-focus-bar>
      <div role="toolbar" aria-label="כלי קריאה" className="flex items-center gap-1.5 rounded-3xl border border-line bg-surface p-1.5" style={{ background: "var(--glass-strong)", backdropFilter: "blur(20px) saturate(1.4)", boxShadow: "var(--glass-shadow)" }}>
        <button type="button" onClick={() => setFocus((f) => !f)} aria-pressed={focus} className={btn} title="מצב קריאה ממוקד (Esc ליציאה)">
          <span aria-hidden>👁</span><span className="sr-only">מצב קריאה ממוקד</span>
        </button>
        <button type="button" onClick={() => setScale((s) => Math.max(0.85, +(s - 0.1).toFixed(2)))} className={btn} aria-label="א− הקטנת הטקסט">א−</button>
        <button type="button" onClick={() => setScale((s) => Math.min(1.6, +(s + 0.1).toFixed(2)))} className={btn} aria-label="א+ הגדלת הטקסט">א+</button>
        <button type="button" onClick={() => cycleTheme()} className={btn} aria-label="החלפת ערכת נושא"><span aria-hidden>🌗</span></button>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className={btn} aria-label="לראש הדף"><span aria-hidden>↑</span></button>
      </div>
    </div>
  );
}
