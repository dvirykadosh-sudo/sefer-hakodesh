"use client";

import { useState } from "react";
import { formatDualDate } from "@/lib/browser-tools";
import { statsStore } from "@/lib/stats";

/** כריכה שמתהפכת ומראה מאחור מי כתב, היכן ומתי. ספר שהושלם מקבל שלט זהב */
export default function BookFlip({ children, he, rows, refs }: { children: React.ReactNode; he: string; rows: [string, string][]; refs: string[] }) {
  const [on, setOn] = useState(false), s = statsStore.use(), done = refs.map((r) => s.refs[r]?.completedAt ?? 0), at = refs.length && done.every(Boolean) ? Math.max(...done) : 0;
  return (
    <div className="bf" data-flipped={on || undefined}>
      <div className="bf-in"><div inert={on}>{children}{at > 0 && <p className="bf-gold" data-gold-plate><b>הושלם</b>{formatDualDate(new Date(at)).split(" · ")[0]}</p>}</div>
        <dl className="bf-back" aria-hidden={!on}><dt className="bf-t">{he}</dt>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
      <button type="button" aria-pressed={on} onClick={() => setOn(!on)} data-flip-book>{on ? "חזרה לכריכה" : "מה כתוב מאחור"}</button>
    </div>
  );
}
