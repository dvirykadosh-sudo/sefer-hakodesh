"use client";

import { useEffect, useRef } from "react";
import { normalizeHebrew } from "@/lib/text-utils";
import { wordsOf } from "./WordPaint";

/** המילים של דיבור המתחיל בתוך הקטע */
export function diburRange(n: string, dibur: string): Range[] {
  const el = [...document.querySelectorAll(`[data-seg="${n}"]`)].find((x) => x.getClientRects().length);
  const want = normalizeHebrew(dibur).split(" ").filter((w) => w && w !== "וגו" && w !== "וכו").slice(0, 6);
  if (!el || !want.length) return [];
  const ws = wordsOf(el), t = ws.map((x) => normalizeHebrew(x.w));
  for (let len = want.length; len > 0; len--) {
    const at = t.findIndex((_, i) => want.slice(0, len).every((w, j) => t[i + j] === w));
    if (at >= 0) return ws.slice(at, at + len).map((x) => x.range);
  }
  return [];
}

/** קו דק מן המילה בפסוק אל הפירוש שלה, והדגשה של שתיהן. עובד על כל אלמנט עם data-cm (מספר הקטע) ו-data-dib */
export default function DiburLink() {
  const path = useRef<SVGPathElement>(null), dot = useRef<SVGCircleElement>(null);
  useEffect(() => {
    let cur: HTMLElement | null = null, ranges: Range[] = [], f = 0;
    const draw = () => {
      const p = path.current, d = dot.current;
      if (!p || !d) return;
      const w = ranges[0]?.getBoundingClientRect();
      if (!cur || !w?.width || !cur.isConnected) { p.setAttribute("d", ""); d.setAttribute("r", "0"); return; }
      const c = cur.getBoundingClientRect(), all = ranges.at(-1)!.getBoundingClientRect();
      const x1 = (Math.min(w.left, all.left) + Math.max(w.right, all.right)) / 2, y1 = w.bottom + 1, right = c.left > x1, x2 = right ? c.left - 3 : c.right + 3, y2 = c.top + Math.min(14, c.height / 2);
      const over = c.left < x1 && c.right > x1;
      p.setAttribute("d", over ? `M${x1} ${y1}C${x1} ${y1 + 20} ${c.right + 14} ${y2 - 24} ${c.right - 2} ${y2}` : `M${x1} ${y1}C${x1} ${y1 + 26} ${x2 + (right ? -60 : 60)} ${y2} ${x2} ${y2}`);
      d.setAttribute("cx", String(x1)); d.setAttribute("cy", String(y1)); d.setAttribute("r", "3");
    };
    const show = (el: HTMLElement | null) => {
      if (el === cur) return;
      cur = el; ranges = el?.dataset.dib ? diburRange(el.dataset.cm!, el.dataset.dib) : [];
      if (typeof Highlight !== "undefined" && CSS.highlights) { if (ranges.length) CSS.highlights.set("dibur", new Highlight(...ranges)); else CSS.highlights.delete("dibur"); }
      draw();
    };
    const over = (e: Event) => show((e.target as Element).closest?.<HTMLElement>("[data-cm]") ?? null);
    const move = () => { cancelAnimationFrame(f); f = requestAnimationFrame(draw); };
    // הערת שוליים נפתחת במקומה
    const note = (e: MouseEvent) => { const m = (e.target as Element).closest?.<HTMLElement>(".footnote-marker"); if (!m || !m.nextElementSibling?.classList.contains("footnote")) return; e.stopPropagation(); e.preventDefault(); m.toggleAttribute("data-open"); };
    document.addEventListener("click", note, true);
    document.addEventListener("pointerover", over); document.addEventListener("focusin", over); addEventListener("scroll", move, true); addEventListener("resize", move);
    return () => { document.removeEventListener("click", note, true); document.removeEventListener("pointerover", over); document.removeEventListener("focusin", over); removeEventListener("scroll", move, true); removeEventListener("resize", move); cancelAnimationFrame(f); CSS.highlights?.delete("dibur"); };
  }, []);
  return <svg className="dib-line no-print" aria-hidden><path ref={path} /><circle ref={dot} r="0" /></svg>;
}
