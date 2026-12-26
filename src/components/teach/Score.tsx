"use client";

import { useRef, useState } from "react";
import { burstConfetti } from "@/components/fun/confetti";
import Icon from "@/components/ui/Icon";
import { createLocalStore } from "@/lib/local-store";

interface Team { n: string; s: number }
export const TEAM_COLORS = ["#a4303a", "#1f5f9a", "#2f7a4f", "#8f5c0c", "#6a3f8a", "#24707a"];
const base: Team[] = [{ n: "אריות", s: 0 }, { n: "נשרים", s: 0 }, { n: "איילים", s: 0 }];
const store = createLocalStore<Team[]>("sefer:scoreboard", base, (r) => (Array.isArray(r) ? (r as Team[]).filter((t) => t && typeof t.n === "string" && Number.isFinite(t.s)).slice(0, 6) : base));

/** לוח תוצאות למקרן: ספרות גדולות על לוח מתהפך. מספרי המקלדת מוסיפים נקודה */
export default function Score() {
  const saved = store.use(), t = saved.length >= 2 ? saved : base, box = useRef<HTMLDivElement>(null), [end, setEnd] = useState(false), top = Math.max(...t.map((x) => x.s));
  const add = (i: number, d: number) => store.set(t.map((x, k) => (k === i ? { ...x, s: Math.min(999, Math.max(0, x.s + d)) } : x)));
  const win = t.filter((x) => x.s === top);
  return (
    <div ref={box} className="scb" data-score onKeyDown={(e) => { const n = Number(e.key); if (e.target instanceof HTMLInputElement || !n || n > t.length) return; add(n - 1, 1); }}>
      <ul style={{ ["--n" as string]: t.length }}>{t.map((x, i) => (
        <li key={i} style={{ ["--c" as string]: TEAM_COLORS[i] }} data-top={(x.s > 0 && x.s === top) || undefined}>
          <input aria-label={`שם קבוצה ${i + 1}`} value={x.n} maxLength={16} onChange={(e) => store.set(t.map((y, k) => (k === i ? { ...y, n: e.target.value } : y)))} />
          <button type="button" className="scb-d" onClick={() => add(i, 1)} aria-label={`${String(x.s).padStart(2, "0")} נקודות ל${x.n}. לחיצה מוסיפה נקודה`}>{String(x.s).padStart(2, "0").split("").map((d, k) => <b key={`${k}${d}`}>{d}</b>)}</button>
          <div>{[-1, 5, 10].map((d) => <button key={d} type="button" onClick={() => add(i, d)} aria-label={`${d > 0 ? `${d} נקודות` : "−1 נקודה"} ל${x.n}`}>{d > 0 ? `+${d}` : "−1"}</button>)}</div>
        </li>))}</ul>
      {end && <p role="status" className="scb-w">{win.length === 1 ? `ניצחו ה${win[0].n}!` : `תיקו: ${win.map((x) => x.n).join(" ו")}`}</p>}
      <div className="scb-t">
        <button type="button" onClick={() => { setEnd(true); const r = box.current!.getBoundingClientRect(); burstConfetti(r.left + r.width / 2, r.top + r.height / 3, 80); }}>מי ניצח?</button>
        {t.length < 6 && <button type="button" onClick={() => store.set([...t, { n: ["אריות", "נשרים", "איילים", "דובים", "צבאים", "נמרים"][t.length], s: 0 }])}>עוד קבוצה</button>}
        {t.length > 2 && <button type="button" onClick={() => store.set(t.slice(0, -1))}>קבוצה פחות</button>}
        <button type="button" onClick={() => { store.set(t.map((x) => ({ ...x, s: 0 }))); setEnd(false); }}><Icon name="refresh" /> איפוס</button>
        <button type="button" onClick={() => { if (document.fullscreenElement) void document.exitFullscreen(); else void box.current?.requestFullscreen?.().catch(() => {}); }}>מסך מלא</button>
      </div>
    </div>
  );
}
