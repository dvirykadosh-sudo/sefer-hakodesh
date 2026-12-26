"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import type { SceneName } from "@/components/ui/PageScene";
import { createLocalStore } from "@/lib/local-store";
import { buzz } from "@/lib/reader";

export interface DayCard { k: string; t?: string; x: string; ref?: string; href?: string; link?: string; big?: boolean; scene: SceneName; end?: boolean }
export const storyDays = createLocalStore<string[]>("sefer:day-story", [], (r) => (Array.isArray(r) ? r.filter((x) => typeof x === "string").slice(-400) : []));
/** כרטיסי היום במסך מלא: נגיעה או החלקה מקדמות, והחזקה עוצרת. אין מעבר אוטומטי אלא אם מבקשים */
export default function DayStory({ cards, iso }: { cards: DayCard[]; iso: string }) {
  const [i, setI] = useState(0), [auto, setAuto] = useState(false), [hold, setHold] = useState(false), x0 = useRef<[number, number, number] | null>(null), c = cards[i], done = storyDays.use();
  const go = useCallback((d: number) => setI((n) => Math.max(0, Math.min(cards.length - 1, n + d))), [cards.length]);
  const secs = Math.max(5, Math.round(c.x.split(/\s+/).length / 2.3) + 2);
  useEffect(() => { if (!auto || hold || c.end) return; const t = setTimeout(() => go(1), secs * 1000); return () => clearTimeout(t); }, [auto, hold, i, c.end, go, secs]);
  useEffect(() => { if (c.end && !storyDays.get().includes(iso)) { storyDays.set((l) => [...l, iso]); buzz("done"); } }, [c.end, iso]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "ArrowLeft" || e.key === "ArrowDown" || e.key === "PageDown") go(1); else if (e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "PageUp") go(-1); else return; e.preventDefault(); }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [go]);
  let run = 0; for (let j = done.length - 1, d = Date.parse(`${iso}T12:00:00Z`); j >= 0 && done[j] === new Date(d).toISOString().slice(0, 10); j--, d -= 86_400_000) run++;
  return (
    <main className="dst" data-day-story={i} aria-roledescription="כרטיסים" aria-label="הלימוד של היום">
      <span key={c.scene} className="dst-bg" style={{ backgroundImage: `url(/scenes/${c.scene}.webp)` }} aria-hidden />
      <div className="dst-top"><div className="dst-bars" aria-hidden>{cards.map((_, j) => <i key={j} data-s={j < i ? "done" : j === i ? "on" : undefined}><b style={auto && j === i && !hold ? { animationDuration: `${secs}s` } : undefined} data-run={(auto && j === i && !hold) || undefined} /></i>)}</div>
        <p><button type="button" onClick={() => setAuto((v) => !v)} aria-pressed={auto}>{auto ? "עצירה" : "מעבר לבד"}</button><span>{i + 1} מתוך {cards.length}</span><Link href="/daily" aria-label="סגירה"><Icon name="close" /></Link></p></div>
      <section className="dst-card" aria-live="polite" tabIndex={0}
        onPointerDown={(e) => { if ((e.target as Element).closest("a, button")) return; x0.current = [e.clientX, e.clientY, Date.now()]; setHold(true); }} onPointerCancel={() => { x0.current = null; setHold(false); }}
        onPointerUp={(e) => { setHold(false); const s = x0.current; x0.current = null; if (!s || getSelection()?.toString()) return; const dx = e.clientX - s[0], dy = e.clientY - s[1]; if (Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(dx)) return; if (Math.abs(dx) > 50) go(dx > 0 ? 1 : -1); else if (Date.now() - s[2] < 350) go(e.clientX > innerWidth * 0.68 ? -1 : 1); }}>
        <div key={i} className="dst-in"><p className="dst-k">{c.k}</p>{c.t ? <h1>{c.t}</h1> : i === 0 ? null : <h1 className="sr-only">{c.k}</h1>}<p className={c.big ? "dst-x ds-big" : "dst-x"}>{c.x}</p>{c.ref && <p className="dst-ref">{c.ref}</p>}{c.href && <Link href={c.href} className="dst-link">{c.link}</Link>}
          {c.end && <p className="dst-end">{run > 1 ? `${run} ימים ברצף. חזק וברוך` : "סיימתם את הלימוד של היום. חזק וברוך"}</p>}</div>
      </section>
      <div className="dst-nav"><button type="button" onClick={() => go(-1)} disabled={!i}>הקודם</button>{c.end ? <Link href="/me">הלימוד שלי</Link> : <button type="button" onClick={() => go(1)} data-next>הבא</button>}</div>
    </main>
  );
}
