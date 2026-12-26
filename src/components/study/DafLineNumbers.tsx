"use client";

import { useEffect, useRef, useState } from "react";

/** מספרי שורות ליד הטקסט המרכזי של צורת הדף, כל חמש שורות. נמדד לפי הפריסה בפועל */
export default function DafLineNumbers({ dep }: { dep: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [marks, setMarks] = useState<{ n: number; top: number }[]>([]);
  useEffect(() => {
    const box = ref.current?.parentElement;
    if (!box) return;
    const measure = () => {
      const bb = box.getBoundingClientRect(), base = bb.top, z = bb.width / (box as HTMLElement).offsetWidth || 1;
      const tops: number[] = [];
      for (const s of box.querySelectorAll("[data-seg]")) for (const r of s.getClientRects()) if (r.width > 4) tops.push((r.bottom - base) / z);
      tops.sort((a, b) => a - b);
      const lines: number[] = [];
      const lh = parseFloat(getComputedStyle(box).lineHeight) || 24;
      for (const t of tops) if (!lines.length || t - lines[lines.length - 1] > lh * 0.5) lines.push(t);
      setMarks(lines.map((top, i) => ({ n: i + 1, top })).filter((x) => x.n % 5 === 0));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, [dep]);
  return (
    <span ref={ref} aria-hidden data-daf-lines={marks.length}>
      {marks.map((m) => (
        <span key={m.n} className="absolute -start-4 select-none font-sans text-[9px] leading-none text-muted" style={{ top: m.top - 14 }}>
          {m.n}
        </span>
      ))}
    </span>
  );
}
