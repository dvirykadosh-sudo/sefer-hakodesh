"use client";

import CityPick from "@/components/kit/CityPick";
import { useEffect, useRef, useState } from "react";
import { bearingTo, distanceKm, facing, turn, windOf } from "@/lib/compass";
import { CITIES } from "@/lib/zmanim";
import { cityPref, useCity } from "@/lib/city-pref";
import { haptic } from "@/lib/reader";

type Orient = DeviceOrientationEvent & { webkitCompassHeading?: number; webkitCompassAccuracy?: number };
type Asks = { requestPermission?: () => Promise<"granted" | "denied"> };

/** מצפן אל מקום המקדש. המיקום והחיישן נקראים במכשיר בלבד ולא נשלחים */
export default function Compass() {
  const city = useCity();
  const [pos, setPos] = useState<{ lat: number; lon: number } | null>(null);
  const [heading, setHeading] = useState<number | null>(null);
  const [on, setOn] = useState(false);
  const [msg, setMsg] = useState("");
  const rose = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null);
  const [need, setNeed] = useState(true);

  const at = pos ?? city;
  const target = bearingTo(at.lat, at.lon);
  const km = distanceKm(at.lat, at.lon);

  const locate = (quiet = false) => navigator.geolocation?.getCurrentPosition(
    (p) => setPos({ lat: p.coords.latitude, lon: p.coords.longitude }),
    () => { if (!quiet) setMsg((m) => m || `המיקום לא התקבל, ולכן הכיוון מחושב מ${city.he}. אפשר לבחור עיר אחרת.`); },
    { timeout: 12_000, maximumAge: 600_000 },
  );

  const start = async () => {
    setMsg("");
    const E = (typeof DeviceOrientationEvent === "undefined" ? null : DeviceOrientationEvent) as unknown as Asks | null;
    if (E?.requestPermission) {
      const r = await E.requestPermission().catch(() => "denied");
      if (r !== "granted") { setMsg("בלי הרשאה לחיישן הכיוון המצפן לא יזוז. כדי לאשר: לסגור את האתר, לפתוח אותו שוב, ללחוץ על הפעלת המצפן ולבחור ״אפשר״."); return; }
    }
    setOn(true); setNeed(false);
    locate();
  };

  // במכשיר שאינו דורש אישור לחיישן, המצפן זז מיד בפתיחת הדף. המיקום נקרא לבד רק אם כבר אושר בעבר
  useEffect(() => {
    const E = (typeof DeviceOrientationEvent === "undefined" ? null : DeviceOrientationEvent) as unknown as Asks | null;
    if (!E || E.requestPermission || !matchMedia("(pointer: coarse)").matches) return;
    const t = setTimeout(() => setOn(true), 0);
    navigator.permissions?.query({ name: "geolocation" }).then((p) => { if (p.state === "granted") { locate(true); setNeed(false); } }).catch(() => undefined);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!on) return;
    let goal: number | null = null, shown = 0, first = true, fix: number | null = null, tx = 28, ty = 0, gx = 28, gy = 0, raf = 0, last = 0, said = 0, hint = false;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduce-motion");
    // הציור נעשה ישירות על הטבעת בכל פריים, בלי לעבור דרך React, ולכן אין פיגור אחרי היד
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min(100, t - (last || t)); last = t;
      if (goal === null) return;
      if (first) { shown = goal; first = false; }
      const d = turn(((shown % 360) + 360) % 360, goal), k = 1 - Math.exp(-dt / 55);
      shown += Math.abs(d) < 0.05 ? d : d * k;
      tx += (gx - tx) * k; ty += (gy - ty) * k;
      if (rose.current) rose.current.style.transform = `translateZ(18px) rotate(${(-shown).toFixed(2)}deg)`;
      if (body.current && !calm) body.current.style.transform = `rotateX(${tx.toFixed(1)}deg) rotateY(${ty.toFixed(1)}deg)`;
      if (t - said > 120) { said = t; setHeading(Math.round(((shown % 360) + 360) % 360)); }
    };
    const read = (e: Orient) => {
      const a = e.alpha, b = e.beta ?? 0, g = e.gamma ?? 0;
      let h: number;
      if (typeof e.webkitCompassHeading === "number" && e.webkitCompassHeading >= 0) {
        // אייפון: הג׳ירוסקופ נותן תנועה חלקה, והמצפן המגנטי מיישר אותו אל הצפון
        if (a === null) h = e.webkitCompassHeading;
        else {
          if (Math.abs(b) < 65 || fix === null) { const want = e.webkitCompassHeading + a, now = fix; fix = now === null || Math.abs(turn(now, want)) > 25 ? want : now + turn(now, want) * 0.08; }
          h = facing(a, b, g) + fix;
        }
        if (!hint && (e.webkitCompassAccuracy ?? 0) > 30) { hint = true; setMsg((m) => m || "הדיוק נמוך כרגע. כדאי להתרחק ממתכת ולהזיז את הטלפון באוויר בצורת שמונה."); }
      } else if (e.absolute && a !== null) h = facing(a, b, g);
      else return;
      h += screen.orientation?.angle ?? 0;
      goal = ((h % 360) + 360) % 360;
      gx = Math.max(4, Math.min(34, 34 - Math.max(0, b) * 0.35)); gy = Math.max(-16, Math.min(16, g * 0.35));
    };
    const name = ("ondeviceorientationabsolute" in window ? "deviceorientationabsolute" : "deviceorientation") as "deviceorientation";
    addEventListener(name, read);
    raf = requestAnimationFrame(draw);
    const t = setTimeout(() => { if (goal === null) setMsg((m) => m || "במכשיר הזה אין חיישן מצפן. הכיוון מוצג ביחס לצפון."); }, 2500);
    return () => { removeEventListener(name, read); cancelAnimationFrame(raf); clearTimeout(t); };
  }, [on]);

  const off = heading === null ? null : turn(heading, target);
  const good = off !== null && Math.abs(off) <= 5;
  // רטט קצר ברגע שמגיעים לכיוון
  useEffect(() => { if (good) haptic(60); }, [good]);
  const text = off === null ? `${Math.round(target)}° מהצפון, לכיוון ${windOf(target)}` : good ? "אתם פונים אל מקום המקדש" : off > 0 ? `לפנות ימינה ${Math.round(off)}°` : `לפנות שמאלה ${Math.round(-off)}°`;

  return (
    <div className="text-center" data-compass>
      <div className="cmp" data-good={good || undefined} role="img" aria-label={`מצפן. ${text}`}>
        <div className="cmp-body" ref={body}>
          <div className="cmp-rose" ref={rose}>
            <svg viewBox="-200 -200 400 400" aria-hidden>
              {Array.from({ length: 72 }, (_, i) => <line key={i} y1={-186} y2={i % 18 === 0 ? -160 : i % 2 ? -178 : -171} transform={`rotate(${i * 5})`} stroke="currentColor" strokeWidth={i % 18 === 0 ? 3 : 1} />)}
              {Array.from({ length: 8 }, (_, i) => i * 45).sort((a, b) => (b % 90) - (a % 90)).map((d) => <g key={d} transform={`rotate(${d})`}><path d={`M0 ${d % 90 ? -96 : -138} L${d % 90 ? 15 : 21} -24 L0 0Z`} fill="var(--cmp-a)" /><path d={`M0 ${d % 90 ? -96 : -138} L${d % 90 ? -15 : -21} -24 L0 0Z`} fill="var(--cmp-b)" /></g>)}
              {[["צפון", 0], ["מזרח", 90], ["דרום", 180], ["מערב", 270]].map(([t, d]) => <text key={t} transform={`rotate(${d}) translate(0 -143)`} textAnchor="middle" fontSize="19" fontWeight="700" fill="currentColor" className="cmp-t">{t}</text>)}
            </svg>
            <div className="cmp-needle" style={{ transform: `translateZ(26px) rotate(${target}deg)` }}>
              <svg viewBox="-200 -200 400 400" aria-hidden>
                <path d="M0 -124 L13 -18 L0 -8Z" fill="#f3cf72" /><path d="M0 -124 L-13 -18 L0 -8Z" fill="#b5821f" />
                <path d="M0 92 L9 16 L0 8Z" fill="#8f97a3" /><path d="M0 92 L-9 16 L0 8Z" fill="#5d6470" />
                <g transform="translate(0 -174) scale(.9)" fill="#d9a63a" stroke="#6e4a0c" strokeWidth="1.2"><path d="M-17 14V-8h34v22h-11V2a6 6 0 0 0-12 0v12z" /><path d="M-19 -8h38v-5h-38z" /></g>
                <circle r="13" fill="#d9a63a" stroke="#6e4a0c" /><circle r="5" fill="#6e4a0c" />
              </svg>
            </div>
          </div>
          <div className="cmp-glass" />
        </div>
        <span className="cmp-mark" aria-hidden />
      </div>
      <p className="mt-10 font-serif text-4xl font-bold" role="status" data-compass-text>{text}</p>
      <p className="mt-2 text-lg text-muted">{pos ? "מהמקום שלכם" : `מ${city.he}`} אל מקום המקדש: {km < 2 ? "פחות משני קילומטרים" : `כ-${Math.round(km).toLocaleString("he-IL")} ק״מ`}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
        {need && <button type="button" onClick={start} className="press rounded-lg bg-accent px-8 py-3.5 text-lg font-bold text-bg">{on ? "חישוב מהמקום שלי" : "הפעלת המצפן"}</button>}
        <label className="flex items-center gap-2">עיר
          <select value={city.id} onChange={(e) => { setPos(null); cityPref.set((p) => ({ ...p, city: e.target.value })); }} className="min-h-12 rounded-lg border px-3">{CITIES.map((c) => <option key={c.id} value={c.id}>{c.he}</option>)}</select>
        </label>
        <CityPick onPick={() => setPos(null)} />
      </div>
      {msg && <p className="mx-auto mt-4 max-w-md" role="alert">{msg}</p>}
    </div>
  );
}
