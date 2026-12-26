"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createLocalStore } from "@/lib/local-store";

/** קו: צבע, רוחב, והקטע שאליו הוא צמוד. הנקודות הן חלקים מרוחב הקטע ומגובהו, ולכן הקו נשאר ליד המילים גם כשהגודל משתנה */
type Stroke = { c: string; w: number; a: string; p: number[] };
export const inkStore = createLocalStore<Record<string, Stroke[]>>("sefer:ink", {}, (r) => (r && typeof r === "object" && !Array.isArray(r) ? (r as Record<string, Stroke[]>) : {}));
const COLORS: [string, string][] = [["#d8435b", "אדום"], ["#2f7de1", "כחול"], ["#2f9e5b", "ירוק"], ["#e8b21e", "מרקר צהוב"]];
/** ציור על הטקסט: בעט, בעכבר או באצבע. keep: לשמור במכשיר לפי הדף. בלי keep הסימון נעלם כשעוברים */
export default function Ink({ root, id, keep = false, onClose, z = 30 }: { root: () => HTMLElement | null; id: string; keep?: boolean; onClose: () => void; z?: number }) {
  const cv = useRef<HTMLCanvasElement>(null), strokes = useRef<Stroke[]>([]), cur = useRef<Stroke | null>(null), [col, setCol] = useState(0), [finger, setFinger] = useState(false), [n, setN] = useState(0), pen = useRef(false);
  const anchor = useCallback((a: string) => (a ? root()?.querySelector<HTMLElement>(`[data-seg="${CSS.escape(a)}"]`) : null) ?? root(), [root]);
  const draw = useCallback(() => {
    const c = cv.current, r = root(); if (!c || !r) return; const b = r.getBoundingClientRect(), d = Math.min(2, devicePixelRatio), H = Math.min(r.scrollHeight, 14000);
    if (c.width !== Math.round(b.width * d) || c.height !== Math.round(H * d)) { c.width = Math.round(b.width * d); c.height = Math.round(H * d); c.style.width = `${b.width}px`; c.style.height = `${H}px`; }
    const g = c.getContext("2d")!, o = c.getBoundingClientRect(); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, b.width, H); g.lineCap = g.lineJoin = "round";
    for (const s of cur.current ? [...strokes.current, cur.current] : strokes.current) { const e = anchor(s.a); if (!e) continue; const q = e.getBoundingClientRect(), wide = s.c === COLORS[3][0]; g.globalAlpha = wide ? 0.38 : 1; g.strokeStyle = s.c; g.lineWidth = wide ? s.w * 5 : s.w; g.beginPath(); for (let i = 0; i < s.p.length; i += 2) { const x = q.left - o.left + s.p[i] * q.width, y = q.top - o.top + s.p[i + 1] * q.height; if (i) g.lineTo(x, y); else { g.moveTo(x, y); g.lineTo(x + 0.1, y); } } g.stroke(); }
    g.globalAlpha = 1;
  }, [root, anchor]);
  useEffect(() => { strokes.current = keep ? [...(inkStore.get()[id] ?? [])] : []; setN(strokes.current.length); draw(); const r = root(), ro = new ResizeObserver(() => draw()); if (r) ro.observe(r); return () => ro.disconnect(); }, [id, keep, draw, root]);
  const save = () => { setN(strokes.current.length); if (!keep) return; inkStore.set((m) => { const x = { ...m }; if (strokes.current.length) x[id] = strokes.current.slice(-400); else delete x[id]; const k = Object.keys(x); if (k.length > 60) delete x[k[0]]; return x; }); };
  const at = (e: { clientX: number; clientY: number }, a: string) => { const q = anchor(a)!.getBoundingClientRect(); return [+((e.clientX - q.left) / q.width).toFixed(4), +((e.clientY - q.top) / q.height).toFixed(4)]; };
  const ok = (e: React.PointerEvent) => e.pointerType !== "touch" || (finger && !pen.current);
  const down = (e: React.PointerEvent) => { if (!ok(e) || e.button > 0) return; if (e.pointerType === "pen") pen.current = true; e.preventDefault(); const c = cv.current!; c.style.pointerEvents = "none"; const under = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-seg]"); c.style.pointerEvents = ""; const a = under?.dataset.seg ?? ""; try { c.setPointerCapture(e.pointerId); } catch { /* אין לכידה */ } cur.current = { c: COLORS[col][0], w: 3, a, p: at(e, a) }; draw(); };
  const move = (e: React.PointerEvent) => { const s = cur.current; if (!s) return; for (const v of e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent]) s.p.push(...at(v, s.a)); if (e.pressure && e.pointerType === "pen") s.w = 1.5 + e.pressure * 4; draw(); };
  const up = () => { if (!cur.current) return; strokes.current.push(cur.current); cur.current = null; save(); draw(); };
  // עט: בלי גלילה מתחתיו. אצבע: גוללת, אלא אם בחרו לצייר בה
  const hover = (e: React.PointerEvent) => { cv.current!.style.touchAction = e.pointerType === "pen" || finger ? "none" : "pan-y pinch-zoom"; };
  return (
    <>
      <canvas ref={cv} className="ink" style={{ zIndex: z, touchAction: finger ? "none" : "pan-y pinch-zoom" }} aria-hidden onPointerEnter={hover} onPointerDown={(e) => { hover(e); down(e); }} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { cur.current = null; draw(); }} data-ink={n} />
      <div className="ink-bar no-print" role="toolbar" aria-label="סימון על הדף">{COLORS.map(([c, t], i) => <button key={c} type="button" aria-label={t} aria-pressed={col === i} onClick={() => setCol(i)}><i style={{ background: c }} /></button>)}<button type="button" onClick={() => { strokes.current.pop(); save(); draw(); }} disabled={!n}>ביטול</button><button type="button" onClick={() => { strokes.current = []; save(); draw(); }} disabled={!n}>ניקוי</button><button type="button" aria-pressed={finger} onClick={() => setFinger((x) => !x)} className="ink-f">גם באצבע</button><button type="button" onClick={onClose} data-ink-close>סיום</button></div>
    </>
  );
}
