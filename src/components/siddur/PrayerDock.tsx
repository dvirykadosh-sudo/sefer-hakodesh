"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { siddurPrefs } from "@/lib/siddur-prefs";

interface Props {
  parts: { id: string; he: string }[];
  cur: string;
  curHe: string;
  daily: boolean;
  kavanot: boolean;
  auto: boolean;
  setAuto: (v: boolean) => void;
  pray: boolean;
  setPray: (v: boolean) => void;
  awake: boolean;
  setAwake: ((v: boolean) => void) | null;
  openBook: () => void;
  fav: boolean;
  toggleFav: () => void;
  onStop: () => void;
  prev?: { href: string; he: string };
  next?: { href: string; he: string };
}

/** סרגל התפילה בטלפון (וגם במצב תפילה במחשב): תוכן, גלילה, גודל האות ומצב תפילה, הכול בהישג האגודל */
export default function PrayerDock({ parts, cur, curHe, daily, kavanot, auto, setAuto, pray, setPray, awake, setAwake, openBook, fav, toggleFav, onStop, prev, next }: Props) {
  const p = siddurPrefs.use();
  const toc = useRef<HTMLDialogElement>(null);
  const opts = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLElement>(null);
  const line = useRef<HTMLElement>(null);
  const [away, setAway] = useState(false);

  useEffect(() => {
    let y = scrollY, raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        if (line.current) line.current.style.width = `${max > 0 ? Math.min(100, (scrollY / max) * 100) : 0}%`;
        // במצב תפילה הסרגל נעלם בגלילה למטה וחוזר בגלילה למעלה או בנגיעה
        if (Math.abs(scrollY - y) > 8) { setAway(scrollY > y && scrollY < max - 40); y = scrollY; }
      });
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);
  useEffect(() => {
    if (!pray) return;
    setAway(false);
    const tap = (e: MouseEvent) => { if (!(e.target as Element).closest("a, button, dialog, input, summary") && getSelection()?.isCollapsed !== false) setAway((v) => !v); };
    addEventListener("click", tap);
    return () => removeEventListener("click", tap);
  }, [pray]);

  const set = (v: Partial<typeof p>) => siddurPrefs.set((s) => ({ ...s, ...v }));
  const size = (d: number) => set({ scale: +Math.min(2.4, Math.max(0.8, p.scale + d)).toFixed(2) });
  const open = (d: HTMLDialogElement | null) => { d?.showModal(); d?.querySelector("[aria-current]")?.scrollIntoView({ block: "center" }); };
  const shut = (e: React.MouseEvent<HTMLDialogElement>) => { if (e.target === e.currentTarget) e.currentTarget.close(); };
  const head = (t: string, d: React.RefObject<HTMLDialogElement | null>) => <header><h2>{t}</h2><button type="button" aria-label="סגירה" onClick={() => d.current?.close()}><Icon name="close" /></button></header>;

  return (
    <>
      <nav ref={bar} aria-label="כלי התפילה" className="sd-dock no-print" data-dock data-away={pray && away ? "" : undefined} onFocus={() => setAway(false)}>
        <div className="sd-dock-p" aria-hidden><i ref={line} style={{ width: 0 }} /></div>
        <div className="sd-dock-row">
          <button type="button" className="sd-dock-toc" aria-haspopup="dialog" aria-label={`תוכן התפילה. עכשיו: ${curHe}`} onClick={() => open(toc.current)}><Icon name="menu" /><span>{curHe}</span></button>
          <button type="button" aria-pressed={auto} onClick={() => setAuto(!auto)}><Icon name={auto ? "stop" : "next"} className={auto ? "" : "-rotate-90"} />{auto ? "עצירה" : "גלילה"}</button>
          <button type="button" aria-haspopup="dialog" onClick={() => open(opts.current)}><span className="sd-dock-aa" aria-hidden />תצוגה</button>
          <button type="button" aria-pressed={pray} onClick={() => setPray(!pray)} data-pray><Icon name={pray ? "close" : "candle"} />{pray ? "יציאה" : "תפילה"}</button>
        </div>
      </nav>

      <dialog ref={toc} className="sd-sheet" aria-label="תוכן התפילה" onClick={shut}>
        {head("תוכן התפילה", toc)}
        <ul>
          {parts.map((x) => (
            <li key={x.id}><button type="button" aria-current={x.id === cur ? "location" : undefined} onClick={() => { toc.current?.close(); document.getElementById(x.id)?.scrollIntoView(); }}>{x.he}</button></li>
          ))}
          {next && <li><Link href={next.href}>התפילה הבאה: {next.he}</Link></li>}
          {prev && <li><Link href={prev.href}>התפילה הקודמת: {prev.he}</Link></li>}
        </ul>
      </dialog>

      <dialog ref={opts} className="sd-sheet" aria-label="תצוגה" onClick={shut}>
        {head("תצוגה", opts)}
        <div className="sd-opts">
          <div className="sd-size" role="group" aria-label="גודל האות">
            <button type="button" aria-label="הגדלת האות" disabled={p.scale >= 2.4} onClick={() => size(0.1)}>א+</button>
            <p style={{ fontSize: `${1.2 * p.scale}rem`, fontWeight: p.bold ? 600 : 400 }} aria-hidden>שִׁמְעָה תְפִלָּתִי</p>
            <button type="button" aria-label="הקטנת האות" disabled={p.scale <= 0.8} onClick={() => size(-0.1)}>א−</button>
          </div>
          <div className="sd-seg"><span id="sd-lead">מרווח השורות</span><div role="group" aria-labelledby="sd-lead">{([["צפוף", 1.65], ["רגיל", 1.95], ["מרווח", 2.3]] as const).map(([t, v]) => <button key={v} type="button" aria-pressed={p.lead === v} onClick={() => set({ lead: v })}>{t}</button>)}</div></div>
          <label>אות עבה <input type="checkbox" checked={p.bold} onChange={(e) => set({ bold: e.target.checked })} /></label>
          {daily && <label>להציג רק מה שנאמר היום <input type="checkbox" checked={p.show === "today"} onChange={(e) => set({ show: e.target.checked ? "today" : "all" })} /></label>}
          <label>להציג הוראות <input type="checkbox" checked={p.ins} onChange={(e) => set({ ins: e.target.checked })} /></label>
          {kavanot && <label>להציג את כוונת השם <input type="checkbox" checked={p.kav} onChange={(e) => set({ kav: e.target.checked })} /></label>}
          <label>מסגרת סביב השם, וכוונה בלחיצה <input type="checkbox" checked={p.name} onChange={(e) => set({ name: e.target.checked })} /></label>
          <label>תפילה בחושך: ענבר על שחור <input type="checkbox" checked={p.amber} onChange={(e) => set({ amber: e.target.checked })} /></label>
          {setAwake && <label>להשאיר את המסך דולק <input type="checkbox" checked={awake} onChange={(e) => setAwake(e.target.checked)} /></label>}
          <label>מהירות הגלילה <input type="range" min={1} max={10} value={p.speed} onChange={(e) => set({ speed: Number(e.target.value) })} /></label>
          <button type="button" onClick={() => { opts.current?.close(); setTimeout(onStop, 60); }} data-mark-stop>עצרתי כאן: לסמן את המקום</button>
          <button type="button" aria-pressed={fav} onClick={toggleFav}>{fav ? `הסרת ״${curHe}״ מהמועדפים` : `הוספת ״${curHe}״ למועדפים`}</button>
          <button type="button" onClick={() => { opts.current?.close(); openBook(); }}>קריאה כמו בספר, עם דפדוף</button>
          <button type="button" onClick={() => { opts.current?.close(); print(); }}>הדפסה</button>
          <Link href="/compass">לאיזה כיוון מתפללים</Link>
        </div>
      </dialog>
    </>
  );
}
