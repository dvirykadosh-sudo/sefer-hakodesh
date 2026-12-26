"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";

export interface RadialItem { t: string; icon: string; go: (n: number) => void }

/** לחיצה ארוכה על מספר הפסוק, או לחיצה ימנית עליו, פותחת תפריט עיגול */
export default function Radial({ items }: { items: RadialItem[] }) {
  const [at, setAt] = useState<{ x: number; y: number; n: number } | null>(null), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let t = 0, sx = 0, sy = 0, fired = false;
    const seg = (e: Event) => { const b = (e.target as Element).closest?.<HTMLElement>("button.seg-num"); return b ? Number(b.dataset.n) : 0; };
    const open = (x: number, y: number, n: number) => { fired = true; navigator.vibrate?.(12); setAt({ x: Math.min(innerWidth - 130, Math.max(130, x)), y: Math.min(innerHeight - 130, Math.max(130, y)), n }); };
    const down = (e: PointerEvent) => { fired = false; const n = seg(e); if (!n || e.button) return; sx = e.clientX; sy = e.clientY; clearTimeout(t); t = window.setTimeout(() => open(sx, sy, n), 480); };
    const move = (e: PointerEvent) => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 9) clearTimeout(t); };
    const up = () => clearTimeout(t);
    const click = (e: MouseEvent) => { if (fired) { fired = false; e.preventDefault(); e.stopPropagation(); } };
    const menu = (e: MouseEvent) => { const n = seg(e); if (n) { e.preventDefault(); if (!fired) open(e.clientX, e.clientY, n); fired = false; } };
    document.addEventListener("pointerdown", down); document.addEventListener("pointermove", move, { passive: true }); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up); document.addEventListener("click", click, true); document.addEventListener("contextmenu", menu);
    return () => { clearTimeout(t); document.removeEventListener("pointerdown", down); document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); document.removeEventListener("click", click, true); document.removeEventListener("contextmenu", menu); };
  }, []);
  useEffect(() => { if (at) box.current?.querySelector("button")?.focus(); }, [at]);
  if (!at) return null;
  const close = () => setAt(null);
  const key = (e: React.KeyboardEvent) => {
    const b = [...box.current!.querySelectorAll("button")], i = b.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "Escape") { e.stopPropagation(); close(); }
    const d = ["ArrowLeft", "ArrowDown"].includes(e.key) ? 1 : ["ArrowRight", "ArrowUp"].includes(e.key) ? -1 : 0;
    if (d) { e.preventDefault(); b[(i + d + b.length) % b.length].focus(); }
  };
  return (
    <div className="rd-bg no-print" onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div ref={box} role="menu" aria-label="פעולות על הפסוק" className="rd" style={{ left: at.x, top: at.y }} onKeyDown={key} data-radial={at.n}>
        {items.map((it, i) => { const a = (i / items.length) * Math.PI * 2; return <button key={it.t} type="button" role="menuitem" style={{ ["--x" as string]: `${(86 * Math.sin(a)).toFixed(1)}px`, ["--y" as string]: `${(-86 * Math.cos(a)).toFixed(1)}px` }} onClick={() => { close(); it.go(at.n); }}><Icon name={it.icon} /><span>{it.t}</span></button>; })}
      </div>
    </div>
  );
}
