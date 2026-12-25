"use client";

import { useEffect, useRef, useState } from "react";
import { createLocalStore } from "@/lib/local-store";

interface Entry { id: string; at: number; min: number; got: string; ask: string; ans: string }
const store = createLocalStore<Entry[]>("sefer:study-log", [], (r) => (Array.isArray(r) ? r.filter((x): x is Entry => !!x && typeof x.id === "string" && Number.isFinite(x.at) && [x.got, x.ask, x.ans].every((s) => typeof s === "string")).slice(-500) : []));
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const day = (t: number) => new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "long" }).format(t);
const OPT = [[15, 3], [25, 5], [45, 10], [60, 10]];

export default function StudyClock() {
  const log = store.use(), [pair, setPair] = useState(1), [phase, setPhase] = useState<"idle" | "work" | "note" | "rest">("idle"), [end, setEnd] = useState(0), [left, setLeft] = useState(0), [hold, setHold] = useState(false), [got, setGot] = useState(""), [ask, setAsk] = useState(""), done = useRef(0);
  const [work, rest] = OPT[pair], total = (phase === "rest" ? rest : work) * 60, shown = phase === "idle" ? work * 60 : left;
  const go = (p: "work" | "rest") => { const s = (p === "work" ? work : rest) * 60; setPhase(p); setLeft(s); setEnd(Date.now() + s * 1000); setHold(false); };
  useEffect(() => {
    if ((phase !== "work" && phase !== "rest") || hold) return;
    const t = setInterval(() => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)); setLeft(s); if (s) return; navigator.vibrate?.(200); if (phase === "work") { done.current = work; setPhase("note"); } else setPhase("idle"); }, 250);
    return () => clearInterval(t);
  }, [phase, hold, end, work]);
  const stop = () => { done.current = Math.round((work * 60 - left) / 60); setPhase("note"); };
  const save = (then: "rest" | "idle") => { if (got.trim() || ask.trim() || done.current) store.set((l) => [...l, { id: crypto.randomUUID(), at: Date.now(), min: done.current, got: got.trim(), ask: ask.trim(), ans: "" }]); setGot(""); setAsk(""); if (then === "rest") go("rest"); else setPhase("idle"); };
  const open = log.filter((e) => e.ask && !e.ans), solved = log.filter((e) => e.ask && e.ans).reverse(), told = log.filter((e) => e.got).slice(-20).reverse(), B = "press min-h-12 rounded-lg border border-line bg-surface px-5 text-lg hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-bg", M = "press min-h-12 rounded-lg bg-accent px-8 text-lg font-bold text-bg", F = "mt-1 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-lg";
  return (
    <div className="mt-10" data-study-clock={phase}>
      {phase === "note" ? <form className="max-w-2xl space-y-5" onSubmit={(e) => { e.preventDefault(); save("rest"); }}>
        <h2 className="font-serif text-4xl font-bold">מה היה בלימוד?</h2>
        <label className="block text-lg">משפט אחד שלמדתי<textarea autoFocus rows={2} maxLength={500} className={F} value={got} onChange={(e) => setGot(e.target.value)} /></label>
        <label className="block text-lg">שאלה שנשארה פתוחה<textarea rows={2} maxLength={500} className={F} value={ask} onChange={(e) => setAsk(e.target.value)} /></label>
        <div className="flex flex-wrap gap-3"><button className={M}>שמירה והפסקה של {rest} דקות</button><button type="button" className={B} onClick={() => save("idle")}>שמירה וסיום</button></div>
      </form> : <div className="grid items-center gap-8 sm:grid-cols-[auto_1fr]">
        <div className="timer-ring" style={{ ["--p" as string]: `${(shown / total) * 360}deg` }}><div className="text-center"><p role="timer" className="font-serif text-6xl font-bold tabular-nums">{mmss(shown)}</p><p className="text-lg text-muted">{phase === "rest" ? "הפסקה" : "לימוד"}</p></div></div>
        <div className="space-y-4">{phase === "idle" ? <><div role="group" aria-label="כמה זמן" className="flex flex-wrap gap-2">{OPT.map(([w, r], i) => <button key={w} type="button" className={B} aria-pressed={pair === i} onClick={() => setPair(i)}>{w} דקות, הפסקה {r}</button>)}</div><button type="button" className={M} onClick={() => go("work")}>מתחילים</button></>
          : <div className="flex flex-wrap gap-3"><button type="button" className={M} onClick={() => { if (hold) setEnd(Date.now() + left * 1000); setHold(!hold); }}>{hold ? "ממשיכים" : "עצירה קצרה"}</button><button type="button" className={B} onClick={phase === "work" ? stop : () => setPhase("idle")}>{phase === "work" ? "סיימתי" : "סוף ההפסקה"}</button></div>}
          {log.length > 0 && <p className="text-lg text-muted">עד היום נרשמו {log.reduce((n, e) => n + e.min, 0)} דקות לימוד.</p>}</div>
      </div>}
      <section className="mt-16" aria-labelledby="oq"><h2 id="oq" className="font-serif text-4xl font-bold">שאלות פתוחות</h2>{!open.length && <p className="mt-2 text-lg text-muted">אין שאלות שמחכות.</p>}
        <ul className="mt-3 divide-y divide-line">{open.map((e) => <li key={e.id} className="py-4"><p className="font-serif text-2xl">{e.ask}</p><p className="text-muted">{day(e.at)}</p><form className="mt-2 flex flex-wrap gap-2" onSubmit={(v) => { v.preventDefault(); const t = String(new FormData(v.currentTarget).get("a") ?? "").trim(); if (t) store.set((l) => l.map((x) => (x.id === e.id ? { ...x, ans: t } : x))); }}><input name="a" maxLength={500} aria-label={`תשובה: ${e.ask}`} placeholder="מצאתי תשובה" className="min-h-12 min-w-0 grow rounded-lg border border-line bg-surface px-3 text-lg" /><button className={B}>שמירה</button></form></li>)}</ul></section>
      {solved.length > 0 && <section className="mt-12"><h2 className="font-serif text-3xl font-bold">שאלות שנפתרו</h2><ul className="mt-2 divide-y divide-line">{solved.map((e) => <li key={e.id} className="py-3 text-lg"><b>{e.ask}</b><p>{e.ans}</p></li>)}</ul></section>}
      {told.length > 0 && <section className="mt-12"><h2 className="font-serif text-3xl font-bold">מה למדתי</h2><ul className="mt-2 divide-y divide-line">{told.map((e) => <li key={e.id} className="py-3 text-lg">{e.got} <span className="text-muted">{day(e.at)}</span></li>)}</ul></section>}
    </div>
  );
}
