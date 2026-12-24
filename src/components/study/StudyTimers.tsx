"use client";

import Icon from "@/components/ui/Icon";
import { useCallback, useEffect, useRef, useState } from "react";
import { createLocalStore } from "@/lib/local-store";
import { toast } from "@/lib/toast";
import { useClickOutside } from "./ReaderToolbar";

/** העדפות: אורך פומודורו והפסקה, מהירות גלילה */
const timerPrefs = createLocalStore<{ work: number; rest: number; speed: number }>("sefer:study-timer", { work: 25, rest: 5, speed: 3 });

function scroller(): HTMLElement | Window {
  const el = document.querySelector<HTMLElement>("[data-study-scroll]");
  return el && el.scrollHeight > el.clientHeight + 4 && getComputedStyle(el).overflowY !== "visible" ? el : window;
}

const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

/** כפתור ⏱️ בסרגל: טיימר לימוד (פומודורו) וגלילה אוטומטית (טלפרומפטר) */
export default function StudyTimers() {
  const prefs = timerPrefs.use();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const ref = useClickOutside(open, close);
  const [phase, setPhase] = useState<"idle" | "work" | "rest">("idle");
  const [left, setLeft] = useState(0);
  const [scrolling, setScrolling] = useState(false);
  const speedRef = useRef(prefs.speed);
  speedRef.current = prefs.speed;

  // טיימר
  useEffect(() => {
    if (phase === "idle") return;
    const id = window.setInterval(() => {
      setLeft((l) => {
        if (l > 1) return l - 1;
        const next = phase === "work" ? "rest" : "work";
        toast(next === "rest" ? `כל הכבוד! הפסקה של ${prefs.rest} דקות ` : "חוזרים ללמוד", "⏱️");
        navigator.vibrate?.(200);
        setPhase(next);
        return (next === "rest" ? prefs.rest : prefs.work) * 60;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, prefs.rest, prefs.work]);

  // גלילה אוטומטית — נעצרת בגלגלת/מגע/מקש
  useEffect(() => {
    if (!scrolling) return;
    const target = scroller();
    let raf = 0;
    let last = performance.now();
    let carry = 0;
    const step = (t: number) => {
      const dt = Math.min(100, t - last);
      last = t;
      carry += (speedRef.current * 6 * dt) / 1000; // 6–60 פיקסלים לשנייה
      const px = Math.floor(carry);
      carry -= px;
      if (px) {
        if (target === window) window.scrollBy(0, px);
        else (target as HTMLElement).scrollTop += px;
      }
      const el = target === window ? document.documentElement : (target as HTMLElement);
      const atEnd = (target === window ? window.scrollY + window.innerHeight : el.scrollTop + el.clientHeight) >= el.scrollHeight - 2;
      if (atEnd) {
        setScrolling(false);
        toast("הגעתם לסוף הפרק", "📜");
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    const stop = () => setScrolling(false);
    const onKey = (e: KeyboardEvent) => (e.key === "Escape" || e.key === " ") && stop();
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", onKey);
    };
  }, [scrolling]);

  const active = phase !== "idle" || scrolling;
  const btn = `press flex h-9 items-center gap-1 rounded-xl border px-2.5 text-sm transition ${active || open ? "border-accent bg-accent-soft text-accent" : "border-line bg-surface hover:border-accent"}`;

  return (
    <div className="relative" ref={ref}>
      <button type="button" className={btn} onClick={() => setOpen((o) => !o)} aria-expanded={open} title="טיימר לימוד וגלילה אוטומטית">
        <Icon name="clock" />
        {phase !== "idle" && (
          <span className="font-mono text-xs tabular-nums" aria-label={`נותרו ${fmt(left)}`}>
            {phase === "rest" ? <Icon name="cup" /> : ""}
            {fmt(left)}
          </span>
        )}
      </button>
      {open && (
        <div role="dialog" aria-label="טיימר וגלילה" className="animate-pop absolute start-0 top-11 z-50 w-72 rounded-2xl border border-line bg-surface p-4 text-sm shadow-xl">
          <h3 className="font-bold">טיימר לימוד (פומודורו)</h3>
          <div className="mt-2 flex items-center gap-2">
            <label className="flex items-center gap-1">
              לימוד
              <input
                type="number"
                min={5}
                max={120}
                value={prefs.work}
                onChange={(e) => timerPrefs.set((p) => ({ ...p, work: Math.max(5, Math.min(120, Number(e.target.value) || 25)) }))}
                className="w-14 rounded-lg border border-line bg-bg px-1 text-center"
              />
            </label>
            <label className="flex items-center gap-1">
              הפסקה
              <input
                type="number"
                min={1}
                max={30}
                value={prefs.rest}
                onChange={(e) => timerPrefs.set((p) => ({ ...p, rest: Math.max(1, Math.min(30, Number(e.target.value) || 5)) }))}
                className="w-12 rounded-lg border border-line bg-bg px-1 text-center"
              />
            </label>
            <span className="text-xs text-muted">דק׳</span>
          </div>
          <div className="mt-2 flex gap-2">
            {phase === "idle" ? (
              <button
                type="button"
                onClick={() => {
                  setPhase("work");
                  setLeft(prefs.work * 60);
                  toast(`${prefs.work} דקות של לימוד — בהצלחה!`, "⏱️");
                }}
                className="press rounded-lg bg-accent px-4 py-1 font-bold text-bg"
              >
                התחלה
              </button>
            ) : (
              <button type="button" onClick={() => setPhase("idle")} className="press rounded-lg border border-line px-4 py-1">
                עצירה ({phase === "work" ? "לימוד" : "הפסקה"} · {fmt(left)})
              </button>
            )}
          </div>

          <h3 className="mt-4 font-bold">גלילה אוטומטית</h3>
          <label className="mt-2 flex items-center gap-2">
            <span className="shrink-0">מהירות</span>
            <input type="range" min={1} max={10} value={prefs.speed} onChange={(e) => timerPrefs.set((p) => ({ ...p, speed: Number(e.target.value) }))} className="w-full accent-[var(--color-accent)]" aria-valuetext={`מהירות ${prefs.speed} מתוך 10`} />
            <span className="w-5 text-center tabular-nums">{prefs.speed}</span>
          </label>
          <button type="button" onClick={() => setScrolling((s) => !s)} aria-pressed={scrolling} className={`press mt-2 rounded-lg px-4 py-1 font-bold ${scrolling ? "border border-line" : "bg-accent text-bg"}`}>
            {scrolling ? "עצירה" : "התחלת גלילה"}
          </button>
          <p className="mt-1 text-xs text-muted">נעצרת בגלגלת, במגע, ברווח או ב-Esc.</p>
        </div>
      )}
    </div>
  );
}
