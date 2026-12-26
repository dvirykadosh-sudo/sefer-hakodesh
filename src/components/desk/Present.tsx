"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useWakeLock } from "@/lib/wake-lock";

interface Slide { h: string; p: string[]; img?: string }
const SKIP = "nav, form, button, dialog, footer, .no-print, [aria-hidden=true], [inert], .sr-only, select, details:not([open]) > :not(summary)";
/** בונה שקפים מהדף: כל כותרת פותחת שקף, וטקסט ארוך נחלק בסוף משפט */
function build(): Slide[] {
  const main = document.querySelector<HTMLElement>("#content main"); if (!main) return [];
  const out: Slide[] = [], title = main.querySelector("h1")?.textContent?.trim() || document.title, img = main.querySelector<HTMLImageElement>(".page-scene img")?.currentSrc;
  out.push({ h: title, p: [], img });
  const segs = [...main.querySelectorAll<HTMLElement>("[data-seg]")].filter((e) => e.offsetParent && !e.closest("[data-seg] [data-seg]"));
  const add = (h: string, t: string) => { const last = out[out.length - 1]; if (out.length > 1 && last.h === h && last.p.join(" ").length + t.length < 300 && last.p.length < 4) last.p.push(t); else out.push({ h, p: [t] }); };
  const cut = (t: string) => { if (t.length <= 340) return [t]; const l: string[] = []; for (const s of t.match(/[^.!?:׃]+[.!?:׃]+\s*|[^.!?:׃]+$/g) ?? [t]) { if (l.length && l[l.length - 1].length + s.length < 320) l[l.length - 1] += s; else l.push(s); } return l.map((x) => x.trim()); };
  if (segs.length > 1) { for (const e of segs) { const n = e.closest("li, article, div")?.querySelector(".seg-num")?.textContent?.trim() ?? e.dataset.seg ?? ""; for (const t of cut(e.innerText.replace(/\s+/g, " ").trim())) if (t) out.push({ h: `${title}, ${n}`, p: [t] }); } return out; }
  let h = title;
  main.querySelectorAll<HTMLElement>("h2, h3, p, li, blockquote, dt, dd").forEach((e) => {
    if (e.closest(SKIP) || !e.offsetParent || e.querySelector("h2, h3, p, li, button, input")) return; const t = e.innerText.replace(/\s+/g, " ").trim(); if (!t) return;
    if (/^H[23]$/.test(e.tagName)) { h = t; if (out[out.length - 1].p.length === 0 && out.length > 1) out.pop(); out.push({ h, p: [] }); return; }
    if (t.length < 3) return; if (out[out.length - 1].h === h && !out[out.length - 1].p.length && out.length > 1) { const [a, ...r] = cut(t); out[out.length - 1].p.push(a); r.forEach((x) => add(h, x)); } else cut(t).forEach((x) => add(h, x));
  });
  return out.filter((s, i) => !i || s.p.length || s.h.length > 2).slice(0, 200);
}
/** מצגת מהדף הפתוח: חיצים, רווח או שלט של מצגות */
export default function Present({ onClose }: { onClose: () => void }) {
  const [slides] = useState(build), [i, setI] = useState(0), box = useRef<HTMLDivElement>(null), close = useRef(onClose); close.current = onClose; useWakeLock(true);
  const go = useCallback((d: number) => setI((x) => Math.max(0, Math.min(slides.length - 1, x + d))), [slides.length]);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null, el = box.current!; el.focus(); void el.requestFullscreen?.().catch(() => undefined); let full = false;
    const k = (e: KeyboardEvent) => { const d = ({ ArrowLeft: 1, ArrowDown: 1, PageDown: 1, " ": 1, Enter: 1, ArrowRight: -1, ArrowUp: -1, PageUp: -1 } as Record<string, number>)[e.key]; if (d && !((e.key === " " || e.key === "Enter") && (e.target as Element).closest("button"))) go(d); else if (e.key === "Home") setI(0); else if (e.key === "End") setI(slides.length - 1); else if (e.key === "Escape") close.current(); else return; e.preventDefault(); e.stopImmediatePropagation(); };
    const f = () => { if (document.fullscreenElement) full = true; else if (full) close.current(); };
    addEventListener("keydown", k, true); document.addEventListener("fullscreenchange", f); const o = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { removeEventListener("keydown", k, true); document.removeEventListener("fullscreenchange", f); document.body.style.overflow = o; if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined); back?.focus?.(); };
  }, [go, slides.length]);
  const s = slides[i]; if (!s) return null;
  const n = s.p.join(" ").length, size = n < 60 ? 7.4 : n < 130 ? 6 : n < 220 ? 5 : n < 320 ? 4.2 : 3.6;
  return (
    <div ref={box} className="prs no-print" role="dialog" aria-modal="true" aria-label="מצגת מהדף" tabIndex={-1} data-present={slides.length}>
      {s.img && <span className="prs-bg" style={{ backgroundImage: `url(${s.img})` }} aria-hidden />}
      <div key={i} className="prs-in" data-title={!s.p.length || undefined} aria-live="polite" onClick={(e) => go(e.clientX > innerWidth * 0.7 ? -1 : 1)}><h2>{s.h}</h2>{s.p.map((t, k) => <p key={k} style={{ fontSize: `min(${size}vmin, ${size * 0.72}vw)` }}>{t}</p>)}</div>
      <div className="prs-bar"><button type="button" onClick={() => go(-1)} disabled={!i}>הקודם</button><span>{i + 1} מתוך {slides.length}</span><button type="button" onClick={() => go(1)} disabled={i === slides.length - 1} data-present-next>הבא</button><button type="button" onClick={onClose}>סיום</button></div>
    </div>
  );
}
