"use client";
import { useEffect, useState } from "react";
import { hdate, utc } from "@/lib/hebrew-year";
import { todayIso } from "@/lib/halacha-days";
import { toHebrewNumeral } from "@/lib/refs";
const N = ["ראשונה", "שנייה", "שלישית", "רביעית", "חמישית", "שישית", "שביעית"], TITHE = ["מעשר שני", "מעשר שני", "מעשר עני", "מעשר שני", "מעשר שני", "מעשר עני", "אין מעשרות: שנת שמיטה"];
const he = (y: number) => `ה׳${toHebrewNumeral(y % 1000)}`;
/** השנה במחזור השמיטה: שנה שמתחלקת בשבע היא שנת השמיטה */
export default function ShmitaCalc() {
  const [y, setY] = useState<number | null>(null), [now, setNow] = useState(0);
  useEffect(() => { const v = hdate(utc(todayIso())).y; setY(v); setNow(v); }, []);
  if (!y) return <div className="shimmer mt-8 h-56" aria-hidden />;
  const p = (y - 1) % 7, next = y + ((7 - (y % 7)) % 7);
  return <section className="mt-8" aria-label="מחשבון שמיטה" data-shmita={p + 1}><div className="flex flex-wrap items-end gap-4"><label className="text-lg">שנה עברית במספרים<input type="number" min={5000} max={6999} value={y} onChange={(e) => { const v = +e.target.value; if (v > 0 && v < 10000) setY(v); }} className="mt-1 block min-h-12 w-40 rounded-lg border border-line bg-surface px-3 text-2xl" /></label><button type="button" className="btn btn-2" onClick={() => setY(y - 1)}>שנה אחורה</button><button type="button" className="btn btn-2" onClick={() => setY(y + 1)}>שנה קדימה</button>{y !== now && <button type="button" className="btn btn-3" onClick={() => setY(now)}>לשנה הזאת</button>}</div>
    <p role="status" className="mt-6 font-serif text-4xl font-bold sm:text-5xl">{he(y)}: {p === 6 ? "שנת שמיטה" : `שנה ${N[p]} בשמיטה`}</p><ol className="mt-5 grid grid-cols-7 gap-1.5" aria-label="שבע השנים">{N.map((t, i) => <li key={t} aria-current={i === p ? "step" : undefined} className={`flex min-h-20 flex-col items-center justify-center text-center ${i === p ? "bg-accent text-bg" : i === 6 ? "bg-gold text-bg" : "bg-surface"}`}><b className="font-serif text-xl sm:text-2xl">{toHebrewNumeral(i + 1)}</b><span className="hidden text-sm sm:block">{he(y - p + i)}</span></li>)}</ol>
    <dl className="mt-6 grid gap-x-12 text-lg sm:grid-cols-2">{[["מעשרות בפירות הארץ", TITHE[p]], ["השמיטה הבאה", p === 6 ? `${he(y + 7)}` : `${he(next)}, בעוד ${next - y === 1 ? "שנה" : next - y === 2 ? "שנתיים" : `${next - y} שנים`}`], ["הקהל", `סוכות ${he(p === 6 ? y + 1 : p === 0 ? y : next + 1)}`], ["שמיטת כספים", `בסוף אלול ${he(next)}`]].map(([a, b]) => <div key={a} className="flex flex-wrap justify-between gap-x-4 border-b border-line py-3"><dt className="text-muted">{a}</dt><dd className="font-bold">{b}</dd></div>)}</dl></section>;
}
