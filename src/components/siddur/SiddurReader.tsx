"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { siddurPrefs } from "@/lib/siddur-prefs";
import { isIsrael, useCity } from "@/lib/city-pref";
import { halachicDate, siddurDay, type Cond } from "@/lib/siddur-day";
import { omerText } from "@/lib/lashon";

const BookMode = dynamic(() => import("@/components/sifrei/BookMode"), { ssr: false });
const localDay = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); };
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** התפילה עצמה: סימון תוספות לפי היום, גלילה אוטומטית, מסך דולק, מצב ספר ושמירת מקום */
export default function SiddurReader({ id, he, parts, children }: { id: string; he: string; parts: { id: string; he: string; b: number }[]; children: React.ReactNode }) {
  const p = siddurPrefs.use();
  const city = useCity();
  const root = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState<Date | null>(null);
  const [pick, setPick] = useState("");
  const [cur, setCur] = useState(parts[0]?.id ?? "");
  const [auto, setAuto] = useState(false);
  const [awake, setAwake] = useState(false);
  const [book, setBook] = useState(false);
  const [msg, setMsg] = useState("");
  const [canWake, setCanWake] = useState(false);

  useEffect(() => { setNow(new Date()); setCanWake("wakeLock" in navigator); }, []);
  const at = now ? (pick ? { date: localDay(pick), night: false } : halachicDate(now, city)) : null;
  const day = at ? siddurDay(at.date, isIsrael(city.tz)) : null;
  const key = day ? [...day.flags].join() + (day.omer ?? "") : "";

  // כל תוספת בנוסח נושאת את התנאי שלה; כאן נקבע מה מהן נאמר היום
  useEffect(() => {
    const el = root.current;
    if (!el || !key || !day) return;
    const has = (c: string) => day.flags.has(c as Cond);
    el.querySelectorAll<HTMLElement>("[data-cond]").forEach((x) => { x.dataset.on = has(x.dataset.cond!) ? "1" : "0"; });
    el.querySelectorAll<HTMLElement>("[data-label]").forEach((x) => { x.dataset.on = has(x.dataset.label!) ? "1" : "0"; });
    el.querySelectorAll<HTMLElement>("[data-omer]").forEach((x) => { x.dataset.on = Number(x.dataset.omer) === day.omer ? "1" : "0"; });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-part]")];
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = innerHeight * 0.35;
        const now = [...els].reverse().find((e) => e.getBoundingClientRect().top < y) ?? els[0];
        if (now) setCur(now.id);
      });
    };
    addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);
  useEffect(() => { if (scrollY > 300) siddurPrefs.set((s) => ({ ...s, last: { g: id, p: cur } })); }, [cur, id]);

  useEffect(() => {
    if (!auto) return;
    let raf = 0, prev = performance.now(), acc = 0;
    const step = (t: number) => {
      acc += ((t - prev) / 1000) * (6 + p.speed * 7);
      prev = t;
      if (acc >= 1) { const n = Math.floor(acc); acc -= n; scrollBy({ top: n, behavior: "instant" }); }
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) setAuto(false);
      else raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [auto, p.speed]);

  useEffect(() => {
    if (!awake) return;
    let lock: { release: () => Promise<void> } | null = null;
    let off = false;
    const get = () => {
      if (document.visibilityState !== "visible") return;
      navigator.wakeLock.request("screen").then((l) => { if (off) void l.release(); else lock = l; }).catch(() => { setAwake(false); setMsg("הדפדפן לא מאפשר להשאיר את המסך דולק"); });
    };
    get();
    document.addEventListener("visibilitychange", get);
    return () => { off = true; document.removeEventListener("visibilitychange", get); void lock?.release(); };
  }, [awake]);

  const fav = p.favs.some((f) => f.g === id && f.p === cur);
  const curHe = parts.find((x) => x.id === cur)?.he ?? he;
  const close = useCallback(() => setBook(false), []);
  const omerJump = day?.omer && id === "counting-of-the-omer";

  return (
    <div ref={root} data-siddur data-show={p.show} data-ins={p.ins ? "on" : "off"} style={{ "--sd-scale": p.scale } as React.CSSProperties}>
      {day && (
        <div className="sd-day" data-day>
          <p><b>{at?.night ? `ליל ${day.text}` : day.text}</b> {day.notices.join(" ")}</p>
          {omerJump && <p className="mt-1 font-serif text-xl font-bold">{omerText(day.omer!)}</p>}
          <label>הצגה לפי תאריך אחר <input type="date" value={pick || iso(at!.date)} onChange={(e) => setPick(e.target.value)} className="min-h-10 rounded-lg border px-2" /></label>
          {pick && <button type="button" onClick={() => setPick("")} className="ms-3 font-semibold text-accent underline underline-offset-4">חזרה להיום</button>}
        </div>
      )}
      <div className="sd-bar no-print" role="group" aria-label="כלי הסידור">
        <select aria-label="מעבר לחלק בתפילה" value={cur} onChange={(e) => document.getElementById(e.target.value)?.scrollIntoView()}>{parts.map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</select>
        <button type="button" className="press ur-btn" onClick={() => setBook(true)} data-open-book><Icon name="book" /> <span>ספר</span></button>
        <button type="button" className="press ur-btn" aria-label="א− הקטנת הטקסט" disabled={p.scale <= 0.8} onClick={() => siddurPrefs.set((s) => ({ ...s, scale: +Math.max(0.8, s.scale - 0.1).toFixed(2) }))}>א−</button>
        <button type="button" className="press ur-btn" aria-label="א+ הגדלת הטקסט" disabled={p.scale >= 2} onClick={() => siddurPrefs.set((s) => ({ ...s, scale: +Math.min(2, s.scale + 0.1).toFixed(2) }))}>א+</button>
        <button type="button" className="press ur-btn" aria-pressed={auto} onClick={() => setAuto((v) => !v)} data-auto>{auto ? "עצירת הגלילה" : "גלילה"}</button>
        {auto && <input type="range" min={1} max={10} value={p.speed} aria-label="מהירות הגלילה" onChange={(e) => siddurPrefs.set((s) => ({ ...s, speed: Number(e.target.value) }))} />}
        <details className="sd-more">
          <summary className="press ur-btn">עוד</summary>
          <div>
            <label><input type="checkbox" checked={p.show === "today"} onChange={(e) => siddurPrefs.set((s) => ({ ...s, show: e.target.checked ? "today" : "all" }))} /> להציג רק מה שנאמר היום</label>
            <label><input type="checkbox" checked={p.ins} onChange={(e) => siddurPrefs.set((s) => ({ ...s, ins: e.target.checked }))} /> להציג הוראות</label>
            {canWake && <label><input type="checkbox" checked={awake} onChange={(e) => setAwake(e.target.checked)} /> להשאיר את המסך דולק</label>}
            <button type="button" aria-pressed={fav} onClick={() => siddurPrefs.set((s) => ({ ...s, favs: fav ? s.favs.filter((f) => !(f.g === id && f.p === cur)) : [...s.favs, { g: id, p: cur, he: curHe }] }))}>{fav ? `הסרת ״${curHe}״ מהמועדפים` : `הוספת ״${curHe}״ למועדפים`}</button>
            <button type="button" onClick={() => { const t = document.getElementById(cur)?.innerText ?? ""; navigator.clipboard.writeText(t).then(() => setMsg("הועתק"), () => setMsg("ההעתקה נכשלה")); }}>העתקת החלק הזה</button>
            <button type="button" onClick={() => window.print()}>הדפסה</button>
            <Link href="/compass">לאיזה כיוון מתפללים</Link>
          </div>
        </details>
        <span role="status" className="text-sm text-muted">{msg}</span>
      </div>
      <div className="ur-grid">
        <aside className="ur-side no-print"><nav aria-label="חלקי התפילה"><ul className="ur-toc">{parts.map((x) => <li key={x.id}><a href={`#${x.id}`} aria-current={x.id === cur ? "location" : undefined}>{x.he}</a></li>)}</ul></nav></aside>
        <div className="sd-text" data-unit-article>{children}</div>
      </div>
      {book && <BookMode track={false} code={id} unit={id} bookHe="סידור עדות המזרח" title={he} cover={null} toc={parts.map((x) => ({ i: x.b, t: x.he }))} startAt={parts.find((x) => x.id === cur)?.b ?? 0} onClose={close} />}
    </div>
  );
}
