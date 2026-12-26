"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createLocalStore } from "@/lib/local-store";
import { studyHref } from "@/lib/refs";
import Ink from "@/components/desk/Ink";
import { useWakeLock } from "@/lib/wake-lock";

const prefs = createLocalStore<{ size: number; count: number }>("sefer:screen", { size: 6, count: 1 });

export default function BigScreen({ urlRef, heRef, start, segments }: { urlRef: string; heRef: string; start: number; segments: { n: number; label: string; html: string }[] }) {
  const { size, count } = prefs.use();
  const [i, setI] = useState(Math.min(Math.max(0, start - 1), Math.max(0, segments.length - 1)));
  const [clock, setClock] = useState(""), [word, setWord] = useState(-1);
  const text = useRef<HTMLDivElement>(null), [fit, setFit] = useState(false), [ink, setInk] = useState(false), all = useRef<HTMLDivElement>(null), inkRoot = useCallback(() => text.current, []);
  // כל הפרק במסך אחד: בוחרים את מספר הטורים והאות הגדולה ביותר שנכנסת
  useEffect(() => {
    const el = all.current; if (!fit || !el) return;
    const run = () => { let best = [8, 1]; for (const c of innerWidth < 700 ? [1, 2] : [1, 2, 3, 4]) { let lo = 8, hi = 90; el.style.setProperty("--c", String(c)); while (hi - lo > 0.5) { const m = (lo + hi) / 2; el.style.fontSize = `${m}px`; if (el.scrollWidth <= el.clientWidth + 2 && el.scrollHeight <= el.clientHeight + 2) lo = m; else hi = m; } if (lo > best[0]) best = [lo, c]; } el.style.setProperty("--c", String(best[1])); el.style.fontSize = `${best[0]}px`; };
    run(); void document.fonts.ready.then(run); addEventListener("resize", run); return () => removeEventListener("resize", run);
  }, [fit, segments]);
  useWakeLock(true);
  /* סמן שעובר בין המילים: חץ מקדם מילה, ובסוף הקטע עוברים לקטע הבא */
  const words = useCallback(() => [...(text.current?.querySelectorAll<HTMLElement>("[data-w]") ?? [])], []);
  const go = useCallback((d: number) => setI((x) => Math.min(Math.max(0, x + d * prefs.get().count), Math.max(0, segments.length - 1))), [segments.length]);
  const step = useCallback((d: number) => setWord((x) => { const n = x + d; if (n >= words().length) { go(1); return 0; } if (n < 0) { go(-1); return 0; } return n; }), [go, words]);
  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" }));
    tick();
    const t = setInterval(tick, 10_000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    // גם שלט של מצגות שולח PageDown/PageUp
    const on = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("button, a, select") && e.key === " ") return;
      const d = { ArrowLeft: 1, ArrowDown: 1, PageDown: 1, " ": 1, ArrowRight: -1, ArrowUp: -1, PageUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      if (word >= 0) step(d); else go(d);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [go, step, word]);
  useEffect(() => {
    const root = text.current;
    if (!root || word < 0) return;
    if (!root.querySelector("[data-w]")) {
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, (n) => (n.parentElement?.closest(".sefaria-html") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT)), l: Text[] = [];
      while (w.nextNode()) l.push(w.currentNode as Text);
      for (const t of l) { const f = document.createDocumentFragment(); for (const x of t.data.split(/(\s+)/)) { if (/[א-ת]/.test(x)) { const s = document.createElement("span"); s.dataset.w = ""; s.textContent = x; f.append(s); } else if (x) f.append(x); } t.replaceWith(f); }
    }
    const l = words(), at = l[Math.min(word, l.length - 1)];
    l.forEach((x) => x.classList.toggle("bw-on", x === at));
    at?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [word, i, count, words]);
  useEffect(() => text.current?.scrollTo(0, 0), [i]);
  const btn = "press rounded-md border border-line px-4 py-2 text-lg hover:border-accent disabled:opacity-30";
  return (
    <main className="fixed inset-0 z-[70] flex flex-col bg-bg" data-big-screen>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-3">
        <h1 className="font-serif text-3xl font-bold">{heRef}</h1>
        <p className="text-2xl tabular-nums" aria-label="השעה">{clock}</p>
      </header>
      {fit ? <div ref={text} className="relative min-h-0 flex-1 px-[2.5vw] py-4 font-serif" role="region" aria-label="כל הפרק" tabIndex={0} data-fit><div ref={all} className="bsf">{segments.map((s) => <p key={s.n}><b className="me-[.35em] text-[.7em] text-accent">{s.label}</b><span className="sefaria-html" dangerouslySetInnerHTML={{ __html: s.html }} /></p>)}</div>{ink && <Ink root={inkRoot} id="fit" onClose={() => setInk(false)} />}</div> : <div ref={text} tabIndex={0} role="region" aria-label="הטקסט" aria-live="polite" className="relative flex-1 overflow-y-auto px-[5vw] py-6 font-serif" style={{ fontSize: `${size}vmin`, lineHeight: 1.6 }}>
        {segments.length ? segments.slice(i, i + count).map((s) => (
          <p key={`${s.n}${word >= 0}`} className="mb-[.5em]"><span className="me-[.4em] align-middle text-[.45em] text-accent">{s.label}</span><span className="sefaria-html" dangerouslySetInnerHTML={{ __html: s.html }} /></p>
        )) : <p className="text-2xl">הטקסט לא נטען כרגע. רעננו את הדף בעוד רגע.</p>}
        {ink && <Ink root={inkRoot} id={`${i}`} onClose={() => setInk(false)} />}
      </div>}
      <footer className="flex flex-wrap items-center justify-center gap-2 border-t border-line px-4 py-3">
        <button type="button" className={btn} onClick={() => go(-1)} disabled={i === 0}>הקודם</button>
        <span className="min-w-24 text-center tabular-nums">{segments.length ? i + 1 : 0} מתוך {segments.length}</span>
        <button type="button" className={btn} onClick={() => go(1)} disabled={i + count >= segments.length}>הבא</button>
        <button type="button" className={btn} aria-label="א− הקטנת האותיות" onClick={() => prefs.set((p) => ({ ...p, size: Math.max(3, p.size - 1) }))}>א−</button>
        <button type="button" className={btn} aria-label="א+ הגדלת האותיות" onClick={() => prefs.set((p) => ({ ...p, size: Math.min(20, p.size + 1) }))}>א+</button>
        <label className="text-lg">קטעים במסך <select value={count} onChange={(e) => prefs.set((p) => ({ ...p, count: Number(e.target.value) }))} className="rounded-md border border-line bg-surface px-2 py-1.5">{[1, 2, 3, 5].map((n) => <option key={n}>{n}</option>)}</select></label>
        <button type="button" className={`${btn} aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-bg`} aria-pressed={word >= 0} onClick={() => setWord((x) => (x < 0 ? 0 : -1))} data-word-cursor>סמן מילה</button>
        {word >= 0 && <><button type="button" className={btn} onClick={() => step(-1)}>מילה קודמת</button><button type="button" className={btn} onClick={() => step(1)} data-word-next>מילה הבאה</button></>}
        <button type="button" className={`${btn} aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-bg`} aria-pressed={ink} onClick={() => setInk((x) => !x)} data-lesson-ink>סימון</button>
        <button type="button" className={`${btn} aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-bg`} aria-pressed={fit} onClick={() => { setFit((x) => !x); setWord(-1); setInk(false); }} data-fit-btn>כל הפרק</button>
        <button type="button" className={btn} onClick={() => prefs.set((p) => ({ ...p, size: 14, count: 1 }))} data-giant>ענק</button>
        <button type="button" className={btn} onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())}>מסך מלא</button>
        <Link href={studyHref(urlRef)} className={btn}>יציאה</Link>
      </footer>
    </main>
  );
}
