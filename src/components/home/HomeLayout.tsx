"use client";

import { useEffect, useRef, useState } from "react";
import { createLocalStore } from "@/lib/local-store";

/** אזורי דף הבית שאפשר לסדר. הראש והסיום קבועים */
export const PARTS = [["book", "הספר הגדול"], ["desk", "השולחן שלכם"], ["season", "חג ושבת"], ["verse", "פסוק היום"], ["week", "פרשת השבוע"], ["siddur", "הסידור והמצפן"], ["daily", "הלימוד היומי"], ["school", "לכיתה ולבית"], ["shelves", "מדפי הספרייה"], ["disputes", "מפת המחלוקות"]] as const;
type Id = (typeof PARTS)[number][0];
const IDS = PARTS.map(([i]) => i as string);
interface Layout { order: string[]; hide: string[]; snap: boolean }
const store = createLocalStore<Layout>("sefer:home-layout", { order: [], hide: [], snap: false }, (r) => { const x = r as Partial<Layout> | null; const ok = (l: unknown) => (Array.isArray(l) ? l.filter((i): i is string => IDS.includes(i as string)) : []); return { order: ok(x?.order), hide: ok(x?.hide), snap: !!x?.snap }; });
const full = (o: string[]) => [...o, ...IDS.filter((i) => !o.includes(i))];
/** סידור אישי של דף הבית: גרירה או חצים, הסתרה, ומעבר אזור אחר אזור */
export default function HomeLayout() {
  const s = store.use(), order = full(s.order), [open, setOpen] = useState(false), [drag, setDrag] = useState<string | null>(null), box = useRef<HTMLUListElement>(null), [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  useEffect(() => { document.documentElement.classList.toggle("home-snap", s.snap); return () => document.documentElement.classList.remove("home-snap"); }, [s.snap]);
  const move = (id: string, to: number) => store.set((x) => { const l = full(x.order).filter((i) => i !== id); l.splice(Math.max(0, Math.min(l.length, to)), 0, id); return { ...x, order: l }; });
  const over = (y: number) => { if (!drag || !box.current) return; const li = [...box.current.children] as HTMLElement[], n = li.findIndex((e) => { const r = e.getBoundingClientRect(); return y < r.top + r.height / 2; }), at = n < 0 ? li.length - 1 : n, cur = order.indexOf(drag), t = at > cur && n >= 0 ? at - 1 : at; if (t !== cur) move(drag, t); };
  const custom = s.order.length > 0 || s.hide.length > 0, B = "press min-h-11 min-w-11 rounded-lg border border-line bg-bg text-lg disabled:opacity-35";
  return (
    <section className="no-print px-4 py-10 text-center" style={{ order: 90 }} data-home-layout>
      {ready && custom && <style>{order.map((i, n) => `[data-home="${i}"]{order:${n + 1}${s.hide.includes(i) ? ";display:none" : ""}}`).join("")}</style>}
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="press min-h-12 rounded-lg border border-line px-6 text-lg hover:border-accent">סידור דף הבית</button>
      {open && <div className="mx-auto mt-5 max-w-lg text-start">
        <p className="text-muted">גוררים שורה למקום אחר, או משתמשים בחצים. נשמר במכשיר הזה.</p>
        <ul ref={box} className="mt-3 space-y-2" onPointerMove={(e) => drag && over(e.clientY)} onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)}>
          {order.map((id, n) => { const he = PARTS.find(([i]) => i === (id as Id))![1], off = s.hide.includes(id); return (
            <li key={id} className={`flex items-center gap-2 rounded-xl border p-2 ps-0 ${drag === id ? "border-accent bg-accent-soft" : "border-line bg-surface"}`}>
              <span className="grid min-h-11 w-11 cursor-grab touch-none place-items-center text-xl text-muted" aria-hidden data-grip={id} onPointerDown={(e) => { e.preventDefault(); (e.target as HTMLElement).releasePointerCapture?.(e.pointerId); box.current?.setPointerCapture(e.pointerId); setDrag(id); }}>⠿</span>
              <span className={`grow text-lg ${off ? "text-muted line-through" : ""}`}>{he}</span>
              <button type="button" className={B} disabled={!n} aria-label={`${he} למעלה`} onClick={() => move(id, n - 1)}>↑</button><button type="button" className={B} disabled={n === order.length - 1} aria-label={`${he} למטה`} onClick={() => move(id, n + 1)}>↓</button>
              <button type="button" className="press min-h-11 min-w-16 rounded-lg px-2 text-accent underline underline-offset-4" onClick={() => store.set((x) => ({ ...x, hide: off ? x.hide.filter((i) => i !== id) : [...x.hide, id] }))}>{off ? "להציג" : "להסתיר"}</button>
            </li>); })}</ul>
        <label className="mt-4 flex min-h-11 items-center gap-3 text-lg"><input type="checkbox" checked={s.snap} onChange={(e) => store.set((x) => ({ ...x, snap: e.target.checked }))} className="h-5 w-5" />כל אזור במסך מלא, עוברים אחד אחד</label>
        {(custom || s.snap) && <button type="button" className="mt-2 min-h-11 text-accent underline underline-offset-4" onClick={() => store.set({ order: [], hide: [], snap: false })}>חזרה לסדר המקורי</button>}
      </div>}
    </section>
  );
}
