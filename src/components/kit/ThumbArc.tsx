"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";

const L: [string, string, string][] = [["/week", "השבוע", "scroll"], ["/daf-yomi", "דף יומי", "book"], ["/ask", "שאל", "chat"], ["/halacha", "הלכה", "scales"], ["/me", "שלי", "person"]];
/** לחיצה ארוכה על הכפתור האמצעי פותחת קשת סביב האגודל. אפשר להחליק אל היעד ולהרים */
export default function ThumbArc({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false), [hot, setHot] = useState(-1), t = useRef(0), held = useRef(false), box = useRef<HTMLDivElement>(null), router = useRouter();
  useEffect(() => { if (!open) return; const e = (k: KeyboardEvent) => k.key === "Escape" && setOpen(false); addEventListener("keydown", e); return () => removeEventListener("keydown", e); }, [open]);
  const at = (x: number, y: number) => [...(box.current?.querySelectorAll("a") ?? [])].findIndex((a) => { const r = a.getBoundingClientRect(); return Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) < 42; });
  return (
    <>
      <span className="contents" onContextMenu={(e) => e.preventDefault()} onClickCapture={(e) => { if (held.current) { e.preventDefault(); e.stopPropagation(); held.current = false; } }}
        onTouchStart={() => { held.current = false; t.current = window.setTimeout(() => { held.current = true; setOpen(true); navigator.vibrate?.(12); }, 380); }}
        onTouchMove={(e) => { if (held.current) setHot(at(e.touches[0].clientX, e.touches[0].clientY)); else clearTimeout(t.current); }}
        onTouchEnd={(e) => { clearTimeout(t.current); if (!held.current) return; e.preventDefault(); if (hot >= 0) { setOpen(false); router.push(L[hot][0]); } setHot(-1); held.current = false; }}>{children}</span>
      <button type="button" className="sr-only focus:not-sr-only" onClick={() => setOpen(true)}>תפריט מהיר</button>
      {open && <div ref={box} className="arc no-print" role="dialog" aria-label="תפריט מהיר" onClick={() => setOpen(false)} data-arc>{L.map(([h, l, i], k) => <Link key={h} href={h} data-hot={k === hot || undefined} style={{ ["--r" as string]: `${64 - k * 32}deg`, ["--i" as string]: k }}><Icon name={i} />{l}</Link>)}</div>}
    </>
  );
}
