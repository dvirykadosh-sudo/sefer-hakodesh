"use client";

import PrayerSky from "./PrayerSky";
import Listen from "@/components/school/Listen";
import HebDate from "@/components/kit/HebDate";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { AfterPrayer, JerusalemDir, ProgressMenorah } from "@/components/siddur/PrayerExtras";
import PrayerStatus from "./PrayerStatus";
import { toast } from "@/lib/toast";
import PrayerDock from "@/components/siddur/PrayerDock";
import Icon from "@/components/ui/Icon";
import { siddurPrefs } from "@/lib/siddur-prefs";
import { isIsrael, useCity } from "@/lib/city-pref";
import { halachicDate, siddurDay, type Cond } from "@/lib/siddur-day";
import { omerText } from "@/lib/lashon";

const BookMode = dynamic(() => import("@/components/sifrei/BookMode"), { ssr: false });
const localDay = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); };
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** התפילה עצמה: סימון תוספות לפי היום, גלילה אוטומטית, מסך דולק, מצב ספר ושמירת מקום */
export default function SiddurReader({ id, he, parts, children, daily = true, kavanot = false, bookHe = "סידור עדות המזרח", prev, next }: { id: string; he: string; parts: { id: string; he: string; b: number }[]; children: React.ReactNode; /** האם לסמן תוספות לפי היום (במחזור לא) */ daily?: boolean; kavanot?: boolean; bookHe?: string; prev?: { href: string; he: string }; next?: { href: string; he: string } }) {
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
  const [pray, setPray] = useState(false);
  const [back, setBack] = useState(false);
  const [lit, setLit] = useState(0), [kn, setKn] = useState(false);
  useEffect(() => { document.documentElement.toggleAttribute("data-amber", p.amber); return () => document.documentElement.removeAttribute("data-amber"); }, [p.amber]);
  useEffect(() => { if (!kn) return; const t = setTimeout(() => setKn(false), 7000); return () => clearTimeout(t); }, [kn]);

  useEffect(() => { setNow(new Date()); setCanWake("wakeLock" in navigator); }, []);
  const at = now ? (pick ? { date: localDay(pick), night: false } : halachicDate(now, city)) : null;
  const day = at ? siddurDay(at.date, isIsrael(city.tz)) : null;
  const key = day ? [...day.flags].join() + (day.omer ?? "") : "";

  // כל תוספת בנוסח נושאת את התנאי שלה; כאן נקבע מה מהן נאמר היום
  useEffect(() => {
    const el = root.current;
    if (!el || !key || !day || !daily) return;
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
        const r = root.current?.getBoundingClientRect();
        if (r) setLit(Math.max(0, Math.min(7, Math.floor(((innerHeight * 0.7 - r.top) / r.height) * 7.2))));
      });
    };
    addEventListener("scroll", on, { passive: true });
    on(); // הגענו מקישור לאמצע התפילה, בלי גלילה
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);
  useEffect(() => { if (scrollY > 300) siddurPrefs.set((s) => ({ ...s, last: { g: id, p: cur, he, t: Date.now() } })); }, [cur, id, he]);
  // הטלפון ננעל או שהדף נטען מחדש באמצע התפילה: חוזרים לחלק שבו עצרנו
  useEffect(() => {
    const l = siddurPrefs.get().last;
    if (location.hash || !l || l.g !== id || !l.t || Date.now() - l.t > 7_200_000 || l.p === parts[0]?.id) return;
    const t = setTimeout(() => { document.getElementById(l.p)?.scrollIntoView(); setBack(true); }, 150);
    const h = setTimeout(() => setBack(false), 9000);
    return () => { clearTimeout(t); clearTimeout(h); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  // מצב תפילה: רק הנוסח על המסך, והמסך נשאר דולק
  useEffect(() => {
    if (!pray) return;
    const h = document.documentElement;
    const at = document.getElementById(cur);
    const off = at ? at.getBoundingClientRect().top : 0;
    h.dataset.pray = "";
    if (at) scrollBy({ top: at.getBoundingClientRect().top - off, behavior: "instant" });
    if ("wakeLock" in navigator) setAwake(true);
    h.requestFullscreen?.().catch(() => undefined);
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.querySelector("dialog[open]")) setPray(false); };
    addEventListener("keydown", esc);
    return () => {
      delete h.dataset.pray;
      setAwake(false);
      removeEventListener("keydown", esc);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pray]);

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
  const toggleFav = () => siddurPrefs.set((s) => ({ ...s, favs: fav ? s.favs.filter((f) => !(f.g === id && f.p === cur)) : [...s.favs, { g: id, p: cur, he: curHe }] }));
  const close = useCallback(() => setBook(false), []);
  // סימון המקום המדויק: סרט ליד השורה שבראש המסך, וחזרה אליו בכל כניסה עד שמסירים
  const markStop = () => {
    const l = [...(root.current?.querySelectorAll<HTMLElement>(".sd-text p[data-b]") ?? [])], el = l.find((x) => x.offsetParent && x.getBoundingClientRect().top > 70) ?? l[0];
    if (!el) return;
    siddurPrefs.set((s) => ({ ...s, stop: { g: id, b: Number(el.dataset.b), t: Date.now() } }));
    toast("סימנו את המקום. תחזרו לכאן בכניסה הבאה", "🔖");
  };
  const stop = p.stop?.g === id ? p.stop : null;
  useEffect(() => {
    const el = stop ? root.current?.querySelector<HTMLElement>(`.sd-text p[data-b="${stop.b}"]`) : null;
    el?.classList.add("sd-stop");
    return () => el?.classList.remove("sd-stop");
  }, [stop]);
  useEffect(() => {
    const s = siddurPrefs.get().stop;
    if (location.hash || s?.g !== id || Date.now() - s.t > 43_200_000) return;
    const t = setTimeout(() => { const el = root.current?.querySelector<HTMLElement>(`.sd-text p[data-b="${s.b}"]`); if (!el) return; scrollBy({ top: el.getBoundingClientRect().top - 90, behavior: "instant" }); setBack(true); }, 260);
    return () => clearTimeout(t);
  }, [id]);
  const omerJump = day?.omer && id === "counting-of-the-omer";

  return (
    <div ref={root} data-siddur data-show={p.show} data-ins={p.ins ? "on" : "off"} data-kav={p.kav ? "" : undefined} data-bold={p.bold ? "" : undefined} data-name={p.name ? "" : undefined} onClick={(e) => { if (p.name && (e.target as Element).closest(".sd-name")) setKn(true); }} style={{ "--sd-scale": p.scale, "--sd-lead": p.lead } as React.CSSProperties}>
      <PrayerSky />
      {!day && daily && <div className="sd-day invisible" aria-hidden><p><b>יום</b></p><label>הצגה לפי תאריך אחר <input type="date" tabIndex={-1} disabled className="min-h-10 rounded-lg border px-2" /></label></div>}
      {day && daily && (
        <div className="sd-day" data-day>
          <p><b>{at?.night ? `ליל ${day.text}` : day.text}</b> {day.notices.join(" ")}</p>
          {omerJump && <p className="mt-1 font-serif text-xl font-bold">{omerText(day.omer!)}</p>}
          <label>הצגה לפי תאריך אחר <input type="date" value={pick || iso(at!.date)} onChange={(e) => setPick(e.target.value)} className="min-h-10 rounded-lg border px-2" /></label> <HebDate value={pick || iso(at!.date)} onChange={setPick} />
          {pick && <button type="button" onClick={() => setPick("")} className="ms-3 font-semibold text-accent underline underline-offset-4">חזרה להיום</button>}
        </div>
      )}
      <div className="sd-bar no-print" role="group" aria-label="כלי הסידור">
        <select aria-label="מעבר לחלק בתפילה" value={cur} onChange={(e) => document.getElementById(e.target.value)?.scrollIntoView()}>{parts.map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</select>
        <button type="button" className="press ur-btn" onClick={() => setBook(true)} data-open-book><Icon name="book" /> <span>ספר</span></button>
        <button type="button" className="press ur-btn" aria-label="א− הקטנת הטקסט" disabled={p.scale <= 0.8} onClick={() => siddurPrefs.set((s) => ({ ...s, scale: +Math.max(0.8, s.scale - 0.1).toFixed(2) }))}>א−</button>
        <button type="button" className="press ur-btn" aria-label="א+ הגדלת הטקסט" disabled={p.scale >= 2} onClick={() => siddurPrefs.set((s) => ({ ...s, scale: +Math.min(2, s.scale + 0.1).toFixed(2) }))}>א+</button>
        <button type="button" className="press ur-btn" onClick={() => setPray(true)} data-pray-on>מצב תפילה</button>
        <button type="button" className="press ur-btn" aria-pressed={auto} onClick={() => setAuto((v) => !v)} data-auto>{auto ? "עצירת הגלילה" : "גלילה"}</button>
        {auto && <input type="range" min={1} max={10} value={p.speed} aria-label="מהירות הגלילה" onChange={(e) => siddurPrefs.set((s) => ({ ...s, speed: Number(e.target.value) }))} />}
        <JerusalemDir />
        <Listen target=".sd-text" compact />
        <details className="sd-more">
          <summary className="press ur-btn">עוד</summary>
          <div>
            {daily && <label><input type="checkbox" checked={p.show === "today"} onChange={(e) => siddurPrefs.set((s) => ({ ...s, show: e.target.checked ? "today" : "all" }))} /> להציג רק מה שנאמר היום</label>}
            {kavanot && <label><input type="checkbox" checked={p.kav} onChange={(e) => siddurPrefs.set((s) => ({ ...s, kav: e.target.checked }))} /> להציג את כוונת השם</label>}
            <label><input type="checkbox" checked={p.ins} onChange={(e) => siddurPrefs.set((s) => ({ ...s, ins: e.target.checked }))} /> להציג הוראות</label>
            <label><input type="checkbox" checked={p.name} onChange={(e) => siddurPrefs.set((s) => ({ ...s, name: e.target.checked }))} /> מסגרת סביב השם, וכוונה בלחיצה</label>
            <label><input type="checkbox" checked={p.amber} onChange={(e) => siddurPrefs.set((s) => ({ ...s, amber: e.target.checked }))} /> תפילה בחושך: ענבר על שחור</label>
            {canWake && <label><input type="checkbox" checked={awake} onChange={(e) => setAwake(e.target.checked)} /> להשאיר את המסך דולק</label>}
            <button type="button" aria-pressed={fav} onClick={toggleFav}>{fav ? `הסרת ״${curHe}״ מהמועדפים` : `הוספת ״${curHe}״ למועדפים`}</button>
            <button type="button" onClick={() => { const t = document.getElementById(cur)?.innerText ?? ""; navigator.clipboard.writeText(t).then(() => setMsg("הועתק"), () => setMsg("ההעתקה נכשלה")); }}>העתקת החלק הזה</button>
            <button type="button" onClick={() => window.print()}>הדפסה</button>
            <Link href="/compass">לאיזה כיוון מתפללים</Link>
          </div>
        </details>
        <span role="status" className="text-sm text-muted">{msg}</span>
      </div>
      <PrayerStatus id={id} parts={parts} cur={cur} />
      <div className="ur-grid">
        <aside className="ur-side no-print"><nav aria-label="חלקי התפילה"><ProgressMenorah n={lit} /><ul className="ur-toc">{parts.map((x) => <li key={x.id}><a href={`#${x.id}`} aria-current={x.id === cur ? "location" : undefined}>{x.he}</a></li>)}</ul></nav></aside>
        <div className="sd-text" data-unit-article>{children}</div>
      </div>
      <AfterPrayer he={he} />
      {kn && <p className="sd-nk no-print" role="status">בקריאת השם מכוונים שהוא אדון הכול, ובכתיבתו שהיה, הווה ויהיה. (שולחן ערוך אורח חיים, סימן ה׳)</p>}
      <PrayerDock parts={parts} cur={cur} curHe={curHe} daily={daily} kavanot={kavanot} auto={auto} setAuto={setAuto} pray={pray} setPray={setPray} awake={awake} setAwake={canWake ? setAwake : null} openBook={() => setBook(true)} fav={fav} toggleFav={toggleFav} onStop={markStop} prev={prev} next={next} />
      {back && <p className="sd-back no-print" role="status">חזרנו למקום שבו עצרתם <button type="button" onClick={() => { scrollTo({ top: 0 }); setBack(false); siddurPrefs.set((s) => ({ ...s, stop: null })); }}>להתחלה</button></p>}
      {book && <BookMode track={false} code={id} unit={id} bookHe={bookHe} title={he} cover={null} toc={parts.map((x) => ({ i: x.b, t: x.he }))} startAt={parts.find((x) => x.id === cur)?.b ?? 0} onClose={close} />}
    </div>
  );
}
