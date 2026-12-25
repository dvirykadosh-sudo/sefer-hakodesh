"use client";

import { useEffect, useRef, useState } from "react";
import { createLocalStore } from "@/lib/local-store";
import LessonClock from "./LessonClock";
import { burstConfetti } from "@/components/fun/confetti";

const classStore = createLocalStore<{ names: string }>("sefer:class-names", { names: "" }, (r) => ({ names: typeof (r as { names?: unknown })?.names === "string" ? (r as { names: string }).names.slice(0, 4000) : "" }));
const COLORS = ["#1f4b7a", "#8a4a16", "#2f6b4f", "#7a2436", "#5a4a8a", "#8a6a12", "#24666e", "#6b3f5e"];
const BTN = "press min-h-12 rounded-lg border border-line bg-surface px-5 text-lg hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-bg disabled:opacity-50", MAIN = "press min-h-12 rounded-lg bg-accent px-7 text-lg font-bold text-bg disabled:opacity-50";
const rnd = (n: number) => crypto.getRandomValues(new Uint32Array(1))[0] % n;

function Wheel({ names }: { names: string[] }) {
  const [turn, setTurn] = useState(0), [won, setWon] = useState<string | null>(null), [busy, setBusy] = useState(false), [out, setOut] = useState<string[]>([]);
  const left = names.filter((n) => !out.includes(n)), list = left.length ? left : names, n = Math.max(1, list.length), a = 360 / n, box = useRef<HTMLDivElement>(null);
  const spin = () => {
    const i = rnd(list.length), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setBusy(true); setWon(null);
    // החץ למעלה: מסובבים כך שאמצע הפלח שנבחר יגיע אליו
    setTurn((t) => t + (still ? 0 : 360 * 5) + ((360 - (i * a + a / 2) - (t % 360) + 720) % 360));
    setTimeout(() => { setBusy(false); setWon(list[i]); const r = box.current?.getBoundingClientRect(); if (r) burstConfetti(r.left + r.width / 2, r.top + r.height / 3, 50); }, still ? 50 : 4200);
  };
  const pt = (deg: number, r = 100) => `${100 + r * Math.sin((deg * Math.PI) / 180)},${100 - r * Math.cos((deg * Math.PI) / 180)}`;
  return (
    <section aria-labelledby="ct-wheel"><h2 id="ct-wheel" className="font-serif text-4xl font-bold">הגרלה</h2>
      {names.length < 2 ? <p className="mt-3 text-lg text-muted">כתבו למטה לפחות שני שמות, והגלגל יופיע.</p> : <div className="mt-5 grid items-center gap-8 md:grid-cols-[minmax(0,30rem)_1fr]">
        <div ref={box} className="relative mx-auto w-full max-w-[30rem]"><span className="wheel-pin" aria-hidden /><svg viewBox="-4 -4 208 208" className="w-full" aria-hidden style={{ rotate: `${turn}deg`, transition: "rotate 4s cubic-bezier(.12,.8,.12,1)" }}>
          <circle cx="100" cy="100" r="103" fill="#d9b45f" />
          {list.map((name, i) => <g key={`${name}${i}`}>{n === 1 ? <circle cx="100" cy="100" r="100" fill={COLORS[0]} /> : <path d={`M100,100 L${pt(i * a)} A100,100 0 ${a > 180 ? 1 : 0} 1 ${pt((i + 1) * a)} Z`} fill={COLORS[i % COLORS.length === 0 && i === n - 1 ? 3 : i % COLORS.length]} stroke="#f3dfae" strokeWidth=".7" />}
            <text transform={`rotate(${i * a + a / 2} 100 100) translate(100 14) rotate(90)`} fill="#fff" fontSize={Math.max(4.5, Math.min(13, 150 / n))} dominantBaseline="middle" textAnchor="start" direction="ltr" fontFamily="var(--font-serif)" fontWeight="700">{name.slice(0, 14)}</text></g>)}
          <circle cx="100" cy="100" r="11" fill="#f3dfae" />
        </svg></div>
        <div className="text-center md:text-start"><p role="status" className="min-h-[5rem] font-serif text-5xl font-bold sm:text-7xl">{won ?? (busy ? "…" : "")}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3 md:justify-start"><button type="button" className={MAIN} onClick={spin} disabled={busy}>סיבוב</button>{won && !out.includes(won) && <button type="button" className={BTN} onClick={() => (setOut([...out, won]), setWon(null))}>להוציא מהגלגל</button>}{out.length > 0 && <button type="button" className={BTN} onClick={() => setOut([])}>להחזיר את כולם</button>}</div>
          <p className="mt-3 text-muted">{left.length ? `בגלגל: ${left.length} שמות` : "כולם כבר עלו, והגלגל מתחיל מחדש."}</p></div>
      </div>}
    </section>
  );
}
function Timer() {
  const [min, setMin] = useState(5), [end, setEnd] = useState<number | null>(null), [left, setLeft] = useState(300), done = left <= 0;
  useEffect(() => { if (!end) return; const t = setInterval(() => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)); setLeft(s); if (!s) { setEnd(null); try { const c = new AudioContext(), o = c.createOscillator(), g = c.createGain(); o.connect(g).connect(c.destination); o.frequency.value = 528; g.gain.setValueAtTime(0.25, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 2.5); o.start(); o.stop(c.currentTime + 2.5); } catch { /* אין צליל בדפדפן זה */ } } }, 250); return () => clearInterval(t); }, [end]);
  const set = (m: number) => { setMin(m); setEnd(null); setLeft(m * 60); }, frac = Math.min(1, left / (min * 60));
  return (
    <section aria-labelledby="ct-timer"><h2 id="ct-timer" className="font-serif text-4xl font-bold">שעון</h2>
      <div className="mt-4 grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center"><div className="timer-ring" style={{ ["--p" as string]: `${frac * 360}deg` }} data-done={done || undefined}><p role="timer" className="font-serif text-6xl font-bold tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</p></div>
        <div className="space-y-3"><div role="group" aria-label="כמה דקות" className="flex flex-wrap gap-2">{[1, 2, 5, 10, 15, 20, 45].map((m) => <button key={m} type="button" className={BTN} aria-pressed={min === m} onClick={() => set(m)}>{m === 1 ? "דקה" : `${m} דקות`}</button>)}</div>
          <div className="flex flex-wrap gap-3"><button type="button" className={MAIN} onClick={() => { if (end) setEnd(null); else { const s = done ? min * 60 : left; setLeft(s); setEnd(Date.now() + s * 1000); } }}>{end ? "עצירה" : "התחלה"}</button><button type="button" className={BTN} onClick={() => set(min)}>איפוס</button></div>
          <p role="status" className="min-h-7 text-lg font-semibold">{done ? "הזמן נגמר" : ""}</p></div></div>
    </section>
  );
}
function Score() {
  const [t, setT] = useState([{ n: "קבוצה א׳", s: 0 }, { n: "קבוצה ב׳", s: 0 }]), top = Math.max(...t.map((x) => x.s));
  const up = (i: number, d: number) => setT(t.map((x, j) => (j === i ? { ...x, s: Math.max(0, x.s + d) } : x)));
  return (
    <section aria-labelledby="ct-score"><h2 id="ct-score" className="font-serif text-4xl font-bold">ניקוד</h2>
      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">{t.map((x, i) => <div key={i} className="rounded-2xl border-2 bg-surface p-4 text-center" style={{ borderColor: x.s && x.s === top ? "var(--gold)" : "var(--line)" }}>
        <input aria-label={`שם קבוצה ${i + 1}`} value={x.n} maxLength={20} onChange={(e) => setT(t.map((y, j) => (j === i ? { ...y, n: e.target.value } : y)))} className="w-full bg-transparent text-center text-xl font-semibold" />
        <p className="my-2 font-serif text-7xl font-bold tabular-nums" role="status">{x.s}</p><div className="flex justify-center gap-2"><button type="button" className={BTN} aria-label={`פחות נקודה ל${x.n}`} onClick={() => up(i, -1)}>−</button><button type="button" className={MAIN} aria-label={`עוד נקודה ל${x.n}`} onClick={() => up(i, 1)}>+</button></div></div>)}</div>
      <div className="mt-4 flex flex-wrap gap-3">{t.length < 4 && <button type="button" className={BTN} onClick={() => setT([...t, { n: `קבוצה ${"אבגד"[t.length]}׳`, s: 0 }])}>עוד קבוצה</button>}{t.length > 2 && <button type="button" className={BTN} onClick={() => setT(t.slice(0, -1))}>פחות קבוצה</button>}<button type="button" className={BTN} onClick={() => setT(t.map((x) => ({ ...x, s: 0 })))}>איפוס הניקוד</button></div>
    </section>
  );
}
function Groups({ names }: { names: string[] }) {
  const [n, setN] = useState(3), [g, setG] = useState<string[][]>([]);
  const mix = () => { const l = [...names]; for (let i = l.length - 1; i > 0; i--) { const j = rnd(i + 1); [l[i], l[j]] = [l[j], l[i]]; } setG(Array.from({ length: n }, (_, k) => l.filter((_, i) => i % n === k)).filter((x) => x.length)); };
  return (
    <section aria-labelledby="ct-groups"><h2 id="ct-groups" className="font-serif text-4xl font-bold">קבוצות</h2>
      <div className="mt-4 flex flex-wrap items-center gap-3"><label className="text-lg">מספר הקבוצות <input type="number" min={2} max={10} value={n} onChange={(e) => setN(Math.min(10, Math.max(2, Number(e.target.value) || 2)))} className="ms-2 min-h-12 w-20 rounded-lg border border-line bg-surface px-3" /></label><button type="button" className={MAIN} onClick={mix} disabled={names.length < 2}>חלוקה</button></div>
      <div aria-live="polite" className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{g.map((x, i) => <div key={i} className="rounded-2xl border border-line bg-surface p-5"><h3 className="font-serif text-2xl font-bold">קבוצה {i + 1}</h3><ul className="mt-2 text-xl leading-relaxed">{x.map((y, j) => <li key={j}>{y}</li>)}</ul></div>)}</div>
    </section>
  );
}
export default function ClassTools() {
  const { names } = classStore.use(), list = names.split(/[\n,]/).map((x) => x.trim()).filter(Boolean).slice(0, 60);
  return (
    <div className="mt-10 space-y-16" data-class-tools>
      <Wheel names={list} /><Timer /><LessonClock /><Score /><Groups names={list} />
      <section><label className="block"><span className="font-serif text-4xl font-bold">רשימת התלמידים</span><span className="mt-2 block text-muted">שם פרטי בכל שורה. נשמר רק במכשיר הזה.</span><textarea rows={6} value={names} onChange={(e) => classStore.set({ names: e.target.value.slice(0, 4000) })} className="mt-2 block w-full max-w-md rounded-lg border border-line bg-surface px-3 py-2 text-lg" /></label></section>
    </div>
  );
}
