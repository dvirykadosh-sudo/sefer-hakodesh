"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motionOk } from "@/lib/motion";
import { BackArt, SpineArt } from "@/components/ui/Binding";
import { loadHistory } from "@/lib/progress";
import { statsStore } from "@/lib/stats";
import { createLocalStore } from "@/lib/local-store";

export type Stuff = "paint" | "velvet" | "silver" | "leather";
export interface Held { he: string; cover: string | null; color: string; thick: number; stuff: Stuff; clasp: boolean; by: string; place: string; when: string; href: string; start: string; key: string; small?: boolean }
const ownerStore = createLocalStore<string>("sefer:ex-libris", "", (r) => (typeof r === "string" ? r.slice(0, 40) : ""));

/** ספר שמחזיקים ביד: גרירה מסובבת אותו לכל כיוון, עם משקל ותנופה, ולחיצה פותחת */
export default function HandBook({ b }: { b: Held }) {
  const box = useRef<HTMLDivElement>(null), v = useRef({ x: -8, y: 28, vx: 0, vy: 0, drag: false, px: 0, py: 0, moved: 0, raf: 0 }), [open, setOpen] = useState(false), [free, setFree] = useState(!b.clasp), [name, setName] = useState(false), [tilt, setTilt] = useState(false);
  const owner = ownerStore.use(), stats = statsStore.use(), uses = Object.keys(stats.refs).filter((k) => k.startsWith(`${b.key}.`)).length, [mark, setMark] = useState<{ ref: string; he: string } | null>(null);
  useEffect(() => { const h = loadHistory().find((x) => x.urlRef.startsWith(`${b.key}.`)); if (h) setMark({ ref: h.urlRef, he: h.heRef }); }, [b.key]);
  const paint = () => { const s = v.current, e = box.current; if (!e) return; e.style.setProperty("--rx", `${s.x.toFixed(2)}deg`); e.style.setProperty("--ry", `${s.y.toFixed(2)}deg`); e.style.setProperty("--sh", `${(((s.y * 1.6 + s.x) % 200) + 200) % 200}%`); };
  const coast = () => { const s = v.current; cancelAnimationFrame(s.raf); const f = () => { if (s.drag) return; s.vx *= 0.955; s.vy *= 0.955; s.y += s.vy; s.x = Math.max(-75, Math.min(75, s.x + s.vx)); paint(); if (Math.abs(s.vx) + Math.abs(s.vy) > 0.03) s.raf = requestAnimationFrame(f); }; if (motionOk()) s.raf = requestAnimationFrame(f); };
  const to = (x: number, y: number) => { const s = v.current; s.vx = s.vy = 0; if (!motionOk()) { s.x = x; s.y = y; return paint(); } const x0 = s.x, y0 = ((s.y + 180) % 360 + 360) % 360 - 180, t0 = performance.now(); cancelAnimationFrame(s.raf); const f = (t: number) => { const k = Math.min(1, (t - t0) / 650), q = 1 - (1 - k) ** 3; s.x = x0 + (x - x0) * q; s.y = y0 + (y - y0) * q; paint(); if (k < 1) s.raf = requestAnimationFrame(f); }; s.raf = requestAnimationFrame(f); };
  const toggle = () => { if (!open && !free) return setFree(true); setOpen((o) => { to(o ? -8 : -6, o ? 28 : 8); return !o; }); };
  useEffect(() => { const s = v.current; if (motionOk()) { s.y = -92; s.x = 0; paint(); const t = setTimeout(() => to(-8, 28), 420); return () => { clearTimeout(t); cancelAnimationFrame(s.raf); }; } paint(); return () => cancelAnimationFrame(s.raf); }, []);
  useEffect(() => { if (!tilt) return; const on = (e: DeviceOrientationEvent) => { if (v.current.drag || e.gamma === null) return; v.current.y = Math.max(-60, Math.min(60, e.gamma)); v.current.x = Math.max(-40, Math.min(40, (e.beta ?? 45) - 45)) * -1; paint(); }; addEventListener("deviceorientation", on); return () => removeEventListener("deviceorientation", on); }, [tilt]);
  const askTilt = async () => { const D = (globalThis as unknown as { DeviceOrientationEvent?: { requestPermission?: () => Promise<string> } }).DeviceOrientationEvent; if (D?.requestPermission && (await D.requestPermission().catch(() => "")) !== "granted") return; setTilt(!tilt); };
  const B = "press min-h-12 rounded-lg border border-line bg-surface px-5 text-lg hover:border-accent";
  return (
    <div data-hand-book={open ? "open" : "closed"}>
      <div ref={box} className="hb" data-stuff={b.stuff} data-open={open || undefined} data-small={b.small || undefined} style={{ ["--hb" as string]: b.color, ["--bc" as string]: b.color, ["--hd" as string]: `${b.thick}px` }} tabIndex={0} role="group" aria-label={`${b.he}. גרירה או חיצים מסובבים את הספר, Enter פותח`}
        onKeyDown={(e) => { if (e.target !== e.currentTarget) return; const s = v.current, k = { ArrowLeft: [0, -2.4], ArrowRight: [0, 2.4], ArrowUp: [2, 0], ArrowDown: [-2, 0] }[e.key]; if (k) { e.preventDefault(); s.vx = k[0]; s.vy = k[1]; if (motionOk()) coast(); else { s.x += k[0] * 8; s.y += k[1] * 8; paint(); } } else if (e.key === "Enter") toggle(); }}
        onPointerDown={(e) => { if ((e.target as Element).closest("a, input, button")) return; const s = v.current; s.drag = true; s.px = e.clientX; s.py = e.clientY; s.moved = 0; s.vx = s.vy = 0; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { const s = v.current; if (!s.drag) return; const dx = e.clientX - s.px, dy = e.clientY - s.py; s.px = e.clientX; s.py = e.clientY; s.moved += Math.abs(dx) + Math.abs(dy); s.vy = dx * 0.45; s.vx = -dy * 0.35; s.y += s.vy; s.x = Math.max(-75, Math.min(75, s.x + s.vx)); paint(); }}
        onPointerUp={() => { const s = v.current; if (!s.drag) return; s.drag = false; if (s.moved < 6) toggle(); else coast(); }} onPointerCancel={() => { v.current.drag = false; }}>
        <div className="hb-b">
          <div className="hb-back"><BackArt he={b.he} /></div><div className="hb-spine"><SpineArt he={b.he} /></div><i className="hb-e hb-e1" /><i className="hb-e hb-e2" /><i className="hb-e hb-e3" />
          {/* השער: בסגנון דפוסי ונציה */}
          <div className="hb-title" inert={!open}>
            <svg viewBox="0 0 200 280" aria-hidden><path d="M8 278V66Q8 8 100 8t92 58v212M34 278V80q0-46 66-46t66 46v198" /><path d="M14 74h16M14 82h16M170 74h16M170 82h16M14 262h16M170 262h16" /><path d="M22 90q-8 20 0 40t0 40 0 40 0 44M178 90q8 20 0 40t0 40 0 40 0 44" /><path d="M100 14l-9 14 9-4 9 4z" /></svg>
            <div><small>ספר</small><b style={{ fontSize: `${Math.min(34, 190 / Math.max(5, Math.max(...b.he.split(" ").map((w) => w.length))))}px` }}>{b.he}</b><p>{b.by}</p><p>{[b.when, b.place].filter(Boolean).join(", ")}</p><Link href={b.start}>להתחיל לקרוא</Link></div>
          </div>
          {open && motionOk() && <span className="hb-dust" aria-hidden>{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, top: `${40 + ((i * 23) % 55)}%`, animationDelay: `${(i % 7) * 0.12}s`, ["--dx" as string]: `${((i * 53) % 90) - 45}px` }} />)}</span>}
          <div className="hb-cover"><div className="hb-front">{b.cover ? <img src={b.cover} alt="" draggable={false} /> : <span className="hb-emb"><i /><b>{b.he}</b><i /></span>}{b.clasp && <span className="hb-cor"><i /><i /><i /><i /></span>}<i className="hb-foil" />{uses > 8 && <i className="hb-worn" data-worn />}</div>
            {/* הצד הפנימי: שלט הבעלים */}
            <div className="hb-in" inert={!open}><div className="hb-ex"><small>ex libris</small>{name ? <form onSubmit={(e) => { e.preventDefault(); setName(false); }}><input autoFocus aria-label="השם שלכם" value={owner} maxLength={40} onChange={(e) => ownerStore.set(e.target.value)} /><button type="submit">שמירה</button></form> : <><b>{owner || "הספר הזה שייך ל…"}</b><button type="button" onClick={() => setName(true)}>{owner ? "שינוי השם" : "כתיבת השם"}</button></>}</div></div>
          </div>
          {b.clasp && <button type="button" className="hb-clasp" data-free={free || undefined} aria-label={free ? "סגירת סוגר הנחושת" : "פתיחת סוגר הנחושת"} tabIndex={open ? -1 : 0} onClick={() => setFree(!free)} />}
          {mark && <Link className="hb-rib" href={`/study/${mark.ref}`} aria-label={`הסימנייה: ${mark.he}`} title={mark.he} />}
        </div>
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-3"><button type="button" className="press min-h-12 rounded-lg bg-accent px-7 text-lg font-bold text-bg" onClick={toggle} data-open-book>{open ? "סגירת הספר" : free ? "פתיחת הספר" : "שחרור הסוגר"}</button><button type="button" className={B} onClick={() => { v.current.vy = 9; coast(); }}>סיבוב</button><button type="button" className={B} onClick={() => to(-8, 28)}>החזרה למקום</button><button type="button" aria-pressed={tilt} className={`${B} hidden pointer-coarse:block`} onClick={() => void askTilt()}>לפי תנועת הטלפון</button></div>
      <p className="mt-4 text-center"><Link href={b.href} className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">לדף הספר</Link></p>
    </div>
  );
}
