"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { cityPref, useCity } from "@/lib/city-pref";
import { bearingTo, windOf } from "@/lib/compass";

/** שבעת הנרות נדלקים לפי ההתקדמות בתפילה */
export function ProgressMenorah({ n }: { n: number }) {
  const L = [3, 2, 1, 0, 1, 2, 3];
  return <svg viewBox="0 0 140 96" className="pa-m" role="img" aria-label={`${n} נרות מתוך שבעה דולקים`}>{L.map((r, i) => <g key={i}>{r > 0 && i < 3 && <path className="pa-l" d={`M${70 - r * 19} 26a${r * 19} ${r * 17} 0 0 0 ${r * 38} 0`} />}<path className="pa-l" d={`M${13 + i * 19} 26v-5`} /><path className={i < n ? "pa-f" : "pa-o"} d={`M${13 + i * 19} 19c-5-5-2-10 0-14 2 4 5 9 0 14Z`} /></g>)}<path className="pa-l" d="M70 26v58M50 90h40M58 84h24" /></svg>;
}
/** כיוון ירושלים מן העיר שנבחרה בהגדרות */
export function JerusalemDir() {
  const c = useCity(), id = cityPref.use().city; if (id === "jerusalem") return null;
  const d = bearingTo(c.lat, c.lon);
  return <Link href="/compass" className="pa-dir" aria-label={`ירושלים ב${windOf(d)}. פתיחת המצפן`}><svg viewBox="0 0 24 24" style={{ rotate: `${d}deg` }} aria-hidden><path d="M12 3l5 16-5-3-5 3Z" /></svg><span>ירושלים: {windOf(d)}</span></Link>;
}
/** הדלקה בלחיצה: שתי להבות על המסך, לתרגול ולאווירה */
export function CandleLight() {
  const [on, setOn] = useState([false, false]);
  return <div className="pa-c no-print" data-candles><div>{on.map((v, i) => <button key={i} type="button" aria-pressed={v} aria-label={`נר ${i ? "שני" : "ראשון"}`} onClick={() => setOn((o) => o.map((x, k) => (k === i ? !x : x)))}><svg viewBox="0 0 60 150" aria-hidden><path className={v ? "pa-f pa-live" : "pa-o"} d="M30 58c-17-17-7-33 0-48 7 15 17 31 0 48Z" /><path className="pa-w" d="M20 62h20v64H20Z" /><path className="pa-l" d="M10 128h40M18 140h24M30 128v12" /></svg></button>)}</div><p>לחיצה על נר מדליקה אותו על המסך. את המצווה מקיימים בנרות של ממש, לפני השקיעה.</p></div>;
}
/** מצב עמידה: ברכה אחת במסך, בלי דבר נוסף */
export function AmidaMode() {
  const d = useRef<HTMLDialogElement>(null), box = useRef<HTMLDivElement>(null), at = useRef<HTMLDivElement>(null), [pages, setPages] = useState<string[]>([]), [i, setI] = useState(0), x = useRef(0);
  const open = () => {
    const sec = at.current?.closest("section"), out: string[][] = []; if (!sec) return;
    for (const p of sec.querySelectorAll<HTMLElement>("[data-b]:not(h2)")) { if (getComputedStyle(p).display === "none" || p.dataset.on === "0") continue; if (!out.length || (p.dataset.k === "text" && !p.dataset.sm && /^\s*<b>/.test(p.innerHTML))) out.push([]); const c = p.cloneNode(true) as HTMLElement; c.removeAttribute("id"); c.querySelectorAll('[data-on="0"]').forEach((e) => e.remove()); out[out.length - 1].push(c.outerHTML); }
    setPages(out.map((o) => o.join(""))); setI(0); d.current?.showModal();
  };
  useEffect(() => { box.current?.scrollTo({ top: 0 }); }, [i]);
  const go = (n: number) => setI((v) => Math.max(0, Math.min(pages.length - 1, v + n)));
  return <div ref={at} className="no-print text-center"><button type="button" className="press ur-btn" onClick={open} data-amida-mode><Icon name="book" /> מצב עמידה: ברכה אחת במסך</button>
    <dialog ref={d} className="pa-a" aria-label="מצב עמידה" onKeyDown={(e) => { if (e.key === "ArrowLeft") go(1); if (e.key === "ArrowRight") go(-1); }} onTouchStart={(e) => { x.current = e.touches[0].clientX; }} onTouchEnd={(e) => { const m = e.changedTouches[0].clientX - x.current; if (Math.abs(m) > 70) go(m > 0 ? 1 : -1); }}>
      <div ref={box} className="sd-text" tabIndex={0} dangerouslySetInnerHTML={{ __html: pages[i] ?? "" }} />
      <footer><button type="button" disabled={!i} onClick={() => go(-1)}>הקודמת</button><button type="button" onClick={() => d.current?.close()}>יציאה</button><button type="button" disabled={i >= pages.length - 1} onClick={() => go(1)}>הבאה</button></footer>
    </dialog></div>;
}
/** ברכת המזון כברכון: עמודות מתקפלות שגוללים לצד */
export function FoldButton() {
  const [on, setOn] = useState(false), r = useRef<HTMLDivElement>(null);
  useEffect(() => { r.current?.closest("[data-siddur]")?.toggleAttribute("data-fold", on); }, [on]);
  return <div ref={r} className="no-print text-center"><button type="button" className="press ur-btn" aria-pressed={on} onClick={() => setOn((v) => !v)} data-fold-btn><Icon name="cards" /> ברכון מתקפל</button></div>;
}
/** אחרי התפילה */
export function AfterPrayer({ he }: { he: string }) {
  return <section className="pa-e no-print" aria-labelledby="pa-e"><ProgressMenorah n={7} /><h2 id="pa-e">סיימתם {he}</h2><p>לימוד קצר לפני שיוצאים:</p><ul>{[["/halacha", "ההלכה של היום"], ["/mishnah/day", "שתי משניות"], ["/chok", "חק לישראל"], ["/tehillim", "פרק תהילים"]].map(([h, t]) => <li key={h}><Link href={h}>{t}</Link></li>)}</ul></section>;
}
