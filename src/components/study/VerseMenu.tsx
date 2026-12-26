"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import type { RadialItem } from "./Radial";

export interface VerseData { text: string; ref: string; href: string }
/** לחצן ימני על פסוק: תפריט של האתר. עם Shift נפתח התפריט של הדפדפן. וגרירת המספר מוציאה את הפסוק לכל מסמך */
export default function VerseMenu({ items, verse }: { items: RadialItem[]; verse: (n: number) => VerseData | null }) {
  const [at, setAt] = useState<{ x: number; y: number; n: number } | null>(null), box = useRef<HTMLDivElement>(null), get = useRef(verse); get.current = verse;
  useEffect(() => {
    const seg = (e: Event) => { const t = e.target as Element, b = t.closest?.<HTMLElement>("button.seg-num"); return b ? Number(b.dataset.n) : Number(t.closest?.<HTMLElement>("[data-seg]")?.dataset.seg ?? 0); };
    const menu = (e: MouseEvent) => { if (e.shiftKey || e.defaultPrevented || (e as PointerEvent).pointerType === "touch" || getSelection()?.toString() || (e.target as Element).closest?.("a, button.seg-num, input, textarea")) return; const n = seg(e); if (!n) return; e.preventDefault(); setAt({ x: Math.min(innerWidth - 12, Math.max(262, e.clientX)), y: Math.min(e.clientY, innerHeight - 40 - items.length * 44), n }); };
    // רק בעכבר: באצבע, לחיצה ארוכה פותחת את התפריט העגול
    const down = (e: PointerEvent) => { const b = (e.target as Element).closest?.<HTMLElement>("button.seg-num"); if (b) b.draggable = e.pointerType === "mouse"; };
    const drag = (e: DragEvent) => { const b = (e.target as Element).closest?.<HTMLElement>("button.seg-num"), v = b && get.current(Number(b.dataset.n)); if (!v || !e.dataTransfer) return; const esc = (x: string) => x.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`), url = location.origin + v.href; e.dataTransfer.effectAllowed = "copy"; e.dataTransfer.setData("text/plain", `${v.text}\n(${v.ref})`); e.dataTransfer.setData("text/html", `<p dir="rtl">${esc(v.text)}<br><a href="${esc(url)}">(${esc(v.ref)})</a></p>`); const g = document.createElement("div"); g.className = "vdrag"; g.textContent = `${v.text.slice(0, 90)}${v.text.length > 90 ? "…" : ""} (${v.ref})`; document.body.append(g); e.dataTransfer.setDragImage(g, 20, 20); setTimeout(() => g.remove()); };
    document.addEventListener("contextmenu", menu); document.addEventListener("pointerdown", down, true); document.addEventListener("dragstart", drag);
    return () => { document.removeEventListener("contextmenu", menu); document.removeEventListener("pointerdown", down, true); document.removeEventListener("dragstart", drag); };
  }, [items.length]);
  useEffect(() => { if (!at) return; box.current?.querySelector("button")?.focus(); const off = () => setAt(null); addEventListener("scroll", off, true); addEventListener("resize", off); addEventListener("blur", off); return () => { removeEventListener("scroll", off, true); removeEventListener("resize", off); removeEventListener("blur", off); }; }, [at]);
  if (!at) return null;
  const v = verse(at.n);
  const key = (e: React.KeyboardEvent) => { const b = [...box.current!.querySelectorAll("button")], i = b.indexOf(document.activeElement as HTMLButtonElement); if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); e.stopPropagation(); setAt(null); } const d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0; if (d) { e.preventDefault(); e.stopPropagation(); b[(i + d + b.length) % b.length].focus(); } };
  return <div className="vm-bg no-print" onPointerDown={(e) => { if (e.target === e.currentTarget) setAt(null); }} onContextMenu={(e) => { e.preventDefault(); setAt(null); }}><div ref={box} role="menu" aria-label={`פעולות על ${v?.ref ?? "הפסוק"}`} className="vm" style={{ left: at.x, top: Math.max(8, at.y) }} onKeyDown={key} data-verse-menu={at.n}><p>{v?.ref}</p>{items.map((it) => <button key={it.t} type="button" role="menuitem" onClick={() => { setAt(null); it.go(at.n); }}><Icon name={it.icon} />{it.t}</button>)}</div></div>;
}
