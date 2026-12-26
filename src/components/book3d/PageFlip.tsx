"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motionOk } from "@/lib/motion";
import { settingsStore } from "@/lib/reader";
import { pageTurn } from "@/lib/soft-sound";

const STRIPS = 9;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * ספר תלת-ממדי עם דפים שמתקמרים בזמן הדפדוף. ספר עברי: הכריכה נפתחת משמאל לימין.
 * pages[0] הוא העמוד הימני הראשון, pages[1] השמאלי שמולו, וכן הלאה.
 * spread = -1: הספר סגור (רק אם יש cover). גרירה, חצים, כפתורים או לחיצה על שולי הדף מדפדפים.
 * single: עמוד אחד בכל פעם (טלפון) — spread הוא אז מספר העמוד.
 */
export default function PageFlip({
  count,
  page,
  spread,
  onSpread,
  cover,
  single = false,
  label,
  className = "",
  speed = 900,
}: {
  count: number;
  page: (i: number) => React.ReactNode;
  spread: number;
  onSpread: (s: number) => void;
  cover?: React.ReactNode;
  single?: boolean;
  label: string;
  className?: string;
  speed?: number;
}) {
  const last = single ? count - 1 : Math.ceil(count / 2) - 1;
  const first = cover && !single ? -1 : 0;
  /** הדף שבאוויר: בין from ל-from+1 */
  const [leaf, setLeaf] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const t = useRef(0);
  const raf = useRef(0);
  const shown = useRef(spread);
  const busy = useRef(false);

  const paint = useCallback((v: number, hard: boolean) => {
    t.current = v;
    const el = root.current;
    if (!el) return;
    const bend = hard ? 0 : Math.sin(Math.PI * v) * 78;
    el.style.setProperty("--a", `${(180 * v + bend / 2).toFixed(2)}deg`);
    el.style.setProperty("--d", `${(-bend / (STRIPS - 1)).toFixed(3)}deg`);
    el.style.setProperty("--lift", Math.sin(Math.PI * v).toFixed(3));
    el.style.setProperty("--t", v.toFixed(4));
  }, []);

  const run = useCallback(
    (from: number, start: number, end: number) => {
      const hard = from === -1;
      const dur = Math.max(260, (hard ? speed * 1.5 : speed) * Math.abs(end - start));
      const t0 = performance.now();
      cancelAnimationFrame(raf.current);
      busy.current = true;
      if (settingsStore.get().clickSound || settingsStore.get().softSounds) pageTurn();
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / dur);
        paint(start + (end - start) * ease(k), hard);
        if (k < 1) raf.current = requestAnimationFrame(step);
        else {
          busy.current = false;
          const s = end === 1 ? from + 1 : from;
          shown.current = s;
          setLeaf(null);
          root.current?.style.removeProperty("--ty");
          onSpread(s);
        }
      };
      raf.current = requestAnimationFrame(step);
    },
    [onSpread, paint, speed],
  );

  const go = useCallback(
    (dir: 1 | -1) => {
      if (busy.current) return;
      const cur = shown.current;
      const to = cur + dir;
      if (to < first || to > last) return;
      if (!motionOk()) {
        shown.current = to;
        onSpread(to);
        return;
      }
      const from = Math.min(cur, to);
      paint(dir === 1 ? 0 : 1, from === -1);
      setLeaf(from);
      run(from, dir === 1 ? 0 : 1, dir === 1 ? 1 : 0);
    },
    [first, last, onSpread, paint, run],
  );

  // קפיצה מבחוץ (תוכן עניינים, מחוון): צעד אחד מונפש, קפיצה ארוכה ישירה
  useEffect(() => {
    if (busy.current || spread === shown.current) return;
    if (Math.abs(spread - shown.current) === 1) go(spread > shown.current ? 1 : -1);
    else {
      shown.current = spread;
      setLeaf(null);
    }
  }, [spread, go]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // גרירת הדף באצבע או בעכבר
  const drag = useRef<{ x: number; y: number; dir: 1 | -1; on: boolean; from: number } | null>(null);
  const down = (e: React.PointerEvent) => {
    if (busy.current || e.button !== 0 || !root.current) return;
    if ((e.target as HTMLElement).closest("button, input, select")) return;
    const r = root.current.getBoundingClientRect();
    const right = e.clientX > r.left + r.width / 2;
    drag.current = { x: e.clientX, y: e.clientY, dir: single || !right ? 1 : -1, on: false, from: 0 };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !root.current) return;
    const dx = e.clientX - d.x;
    if (!d.on) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - d.y)) return;
      d.dir = dx > 0 ? 1 : -1; // משיכה ימינה = הדף הבא (ספר עברי)
      const to = shown.current + d.dir;
      if (to < first || to > last || !motionOk() || e.pointerType === "mouse" && getSelection()?.toString()) {
        drag.current = null;
        return;
      }
      d.on = true;
      const rb = root.current.getBoundingClientRect();
      root.current.style.setProperty("--ty", String(((d.y - rb.top) / rb.height - 0.5) * 2 * (d.dir === 1 ? 1 : -1)));
      d.from = Math.min(shown.current, to);
      paint(d.dir === 1 ? 0 : 1, d.from === -1);
      setLeaf(d.from);
      root.current.setPointerCapture(e.pointerId);
    }
    const w = root.current.getBoundingClientRect().width * (single ? 1 : 0.9);
    const p = Math.max(0, Math.min(1, Math.abs(dx) / w));
    paint(d.dir === 1 ? p : 1 - p, d.from === -1);
  };
  const up = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.on) return;
    const moved = Math.abs(e.clientX - d.x) > 60;
    run(d.from, t.current, d.dir === 1 ? (moved ? 1 : 0) : moved ? 0 : 1);
  };

  const at = leaf ?? spread;
  const P = (i: number) => (i >= 0 && i < count ? page(i) : <div className="pf-blank" />);
  const rightIdx = single ? at : at * 2;
  const leftIdx = leaf === null ? spread * 2 + 1 : (leaf + 1) * 2 + 1;
  const front = leaf === null ? null : leaf === -1 ? cover : P(single ? leaf : leaf * 2 + 1);
  const back = leaf === null ? null : single ? <div className="pf-blank" /> : P((leaf + 1) * 2);
  const read = last > 0 ? Math.max(0, at) / last : 0;
  const closed = leaf === null && spread === -1;

  return (
    <div
      ref={root}
      className={`pf ${single ? "pf-single" : ""} ${closed ? "pf-closed" : ""} ${leaf !== null ? "pf-turning" : ""} ${leaf === -1 ? "pf-cover-turn" : ""} ${className}`}
      role="group"
      aria-roledescription="ספר"
      aria-label={label}
      tabIndex={0}
      style={{ "--read": read } as React.CSSProperties}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget && (e.target as HTMLElement).closest("input, select, textarea")) return;
        if (e.key === "ArrowLeft" || e.key === "PageDown") { e.preventDefault(); go(1); }
        if (e.key === "ArrowRight" || e.key === "PageUp") { e.preventDefault(); go(-1); }
        if (e.key === "Home") { e.preventDefault(); onSpread(0); }
        if (e.key === "End") { e.preventDefault(); onSpread(last); }
      }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <div className="pf-body">
        <span className="pf-board" aria-hidden />
        <span className="pf-stack pf-stack-r" aria-hidden />
        <span className="pf-stack pf-stack-l" aria-hidden />
        {single ? (
          <div className="pf-page pf-only">{P(leaf === null ? spread : leaf + 1)}</div>
        ) : (
          <>
            {at >= 0 && <div className="pf-page pf-right">{P(rightIdx)}</div>}
            {!closed && <div className="pf-page pf-left">{P(leftIdx)}</div>}
            {closed && <button type="button" className="pf-page pf-left pf-cover" onClick={() => go(1)} title={`פתיחת ${label}`}>{cover}</button>}
          </>
        )}
        {leaf !== null && (
          <div className="pf-leaf" aria-hidden inert>
            {leaf === -1 ? (
              <div className="pf-strip pf-first" style={{ width: "100%" }}>
                <div className="pf-face"><div className="pf-in" style={{ width: "100%" }}>{front}</div></div>
                <div className="pf-face pf-back"><div className="pf-in" style={{ width: "100%" }}>{back}</div></div>
              </div>
            ) : (
              <Strip i={0} front={front} back={back} />
            )}
          </div>
        )}
      </div>
      {!closed && (
        <>
          <button type="button" className="pf-edge pf-edge-next" onClick={() => go(1)} disabled={at >= last} aria-label="הדף הבא" title="הדף הבא" />
          <button type="button" className="pf-edge pf-edge-prev" onClick={() => go(-1)} disabled={at <= first} aria-label="הדף הקודם" title="הדף הקודם" />
        </>
      )}
    </div>
  );
}

/** רצועות מקוננות: כל רצועה מסתובבת מעט ביחס לקודמתה, וכך הדף מתקמר */
function Strip({ i, front, back }: { i: number; front: React.ReactNode; back: React.ReactNode }) {
  const w = `${STRIPS * 100}%`;
  return (
    <div className={`pf-strip ${i === 0 ? "pf-first" : ""}`} style={i === 0 ? { width: `${100 / STRIPS}%` } : undefined}>
      <div className="pf-face"><div className="pf-in" style={{ width: w, transform: `translateX(${(-(STRIPS - 1 - i) * 100) / STRIPS}%)` }}>{front}</div></div>
      <div className="pf-face pf-back"><div className="pf-in" style={{ width: w, transform: `translateX(${(-i * 100) / STRIPS}%)` }}>{back}</div></div>
      {i < STRIPS - 1 && <Strip i={i + 1} front={front} back={back} />}
    </div>
  );
}
