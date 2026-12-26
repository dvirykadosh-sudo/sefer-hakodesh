"use client";

import { useEffect, useState } from "react";
import { copyText } from "@/lib/toast";
import { heRefFromUrl } from "@/lib/refs";
import { createLocalStore } from "@/lib/local-store";
import { addMark, eraseRange, toBase, toRaw, type Mark, type MarkColor } from "@/lib/study-layers";

/** מרקר חופשי: סימונים לפי ref של קטע, בדפדפן בלבד */
const marksStore = createLocalStore<Record<string, Mark[]>>("sefer:marks", {});

const plainWord = (s: string) => s.replace(/[\u0591-\u05c7]/g, "").replace(/[^א-ת״׳"' ]/g, " ").replace(/\s+/g, " ").trim();

const COLORS: { id: MarkColor; label: string; css: string }[] = [
  { id: "yellow", label: "צהוב", css: "#facc15" },
  { id: "green", label: "ירוק", css: "#4ade80" },
  { id: "pink", label: "ורוד", css: "#f472b6" },
];

function rangeFor(el: Element, start: number, end: number): Range | null {
  const nodes: Text[] = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) nodes.push(walk.currentNode as Text);
  const full = nodes.map((n) => n.data).join("");
  const locate = (raw: number) => {
    for (const n of nodes) {
      if (raw <= n.length) return [n, raw] as const;
      raw -= n.length;
    }
    return null;
  };
  const a = locate(toRaw(full, start));
  const b = locate(toRaw(full, end));
  if (!a || !b) return null;
  const r = document.createRange();
  r.setStart(...a);
  r.setEnd(...b);
  return r;
}

function paint() {
  if (typeof Highlight === "undefined" || !CSS.highlights) return;
  const all = marksStore.get();
  const ranges: Record<MarkColor, Range[]> = { yellow: [], green: [], pink: [] };
  document.querySelectorAll("[data-seg][data-ref]").forEach((el) => {
    for (const m of all[el.getAttribute("data-ref")!] ?? []) {
      const r = rangeFor(el, m.start, m.end);
      if (r) ranges[m.color]?.push(r);
    }
  });
  for (const c of COLORS) CSS.highlights.set(`mark-${c.id}`, new Highlight(...ranges[c.id]));
}

interface Picked {
  ref: string;
  start: number;
  end: number;
  x: number;
  y: number;
  text: string;
}

export default function Marker() {
  const [picked, setPicked] = useState<Picked | null>(null);

  useEffect(() => {
    let frame = 0;
    const repaint = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    };
    const observer = new MutationObserver(repaint);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    const off = marksStore.subscribe(repaint);
    repaint();

    let timer: ReturnType<typeof setTimeout>;
    const onSelection = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed || !sel.rangeCount) return setPicked(null);
        const range = sel.getRangeAt(0);
        const node = range.startContainer;
        const el = (node instanceof Element ? node : node.parentElement)?.closest("[data-seg][data-ref]");
        if (!el) return setPicked(null);
        const before = document.createRange();
        before.selectNodeContents(el);
        before.setEnd(range.startContainer, range.startOffset);
        const full = el.textContent ?? "";
        const from = before.toString().length;
        // סימון שחורג מהקטע נחתך בסופו
        const to = el.contains(range.endContainer) ? from + range.toString().length : full.length;
        const box = range.getBoundingClientRect();
        setPicked({ ref: el.getAttribute("data-ref")!, start: toBase(full, from), end: toBase(full, to), x: box.left + box.width / 2, y: box.bottom, text: range.toString().replace(/\s+/g, " ").trim().slice(0, 1500) });
      }, 250);
    };
    document.addEventListener("selectionchange", onSelection);
    return () => {
      observer.disconnect();
      off();
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      document.removeEventListener("selectionchange", onSelection);
      CSS.highlights && COLORS.forEach((c) => CSS.highlights.delete(`mark-${c.id}`));
    };
  }, []);

  if (!picked || picked.end <= picked.start) return null;
  const apply = (color: MarkColor | null) => {
    marksStore.set((all) => {
      const list = all[picked.ref] ?? [];
      const next = color ? addMark(list, { start: picked.start, end: picked.end, color }) : eraseRange(list, picked.start, picked.end);
      return { ...all, [picked.ref]: next };
    });
    window.getSelection()?.removeAllRanges();
    setPicked(null);
  };
  return (
    <div
      role="toolbar"
      aria-label="פעולות על הטקסט שנבחר"
      data-marker-bar
      onPointerDown={(e) => e.preventDefault()}
      className="no-print fixed z-50 flex -translate-x-1/2 items-center gap-1.5 rounded-lg border border-line bg-surface px-2 py-1.5 shadow-xl"
      style={{ left: Math.min(Math.max(picked.x, 150), window.innerWidth - 150), top: Math.min(picked.y + 8, window.innerHeight - 56) }}
    >
      {COLORS.map((c) => (
        <button key={c.id} type="button" onClick={() => apply(c.id)} aria-label={`מרקר ${c.label}`} className="press h-7 w-7 rounded-full border border-line" style={{ background: c.css }} />
      ))}
      <button type="button" onClick={() => apply(null)} className="press rounded-lg px-2 text-xs">
        הסרה
      </button>
      <span aria-hidden className="h-5 w-px bg-line" />
      <button type="button" onClick={() => void copyText(`${picked.text}\n(${heRefFromUrl(picked.ref.replace(/ (?=\d)/, ".").replace(/ /g, "_").replace(":", "."))})`, "הועתק עם המקור")} className="press rounded-lg px-2 text-sm" data-sel-copy>העתקה</button>
      <a href={picked.text.includes(" ") ? `/search?q=${encodeURIComponent(plainWord(picked.text).slice(0, 80))}` : `/dictionary?q=${encodeURIComponent(plainWord(picked.text))}`} className="press rounded-lg px-2 text-sm" data-sel-find>{picked.text.includes(" ") ? "חיפוש" : "מילון"}</a>
    </div>
  );
}
