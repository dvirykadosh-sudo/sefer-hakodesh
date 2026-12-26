"use client";

import { useEffect, useRef, useState } from "react";
import { hebrewDateParts } from "@/lib/lashon";
import { motionOk } from "@/lib/motion";
import { cityPref } from "@/lib/city-pref";
import { siddurDay } from "@/lib/siddur-day";
import { skyPhase, type SkyPhase } from "@/lib/today";
import { CITIES, dayTimes } from "@/lib/zmanim";

/** כוכבים במיקום קבוע (לא אקראי), כדי שהשרת והדפדפן יציירו אותו דבר */
const STARS = Array.from({ length: 90 }, (_, i) => ({
  x: (i * 197.3) % 1600,
  y: ((i * 89.7) % 330) + 8,
  r: 0.7 + ((i * 7) % 5) * 0.28,
  o: 0.35 + ((i * 13) % 7) * 0.09,
  t: i % 6 === 0,
}));

/** השמיים שבאים אחר כך: נגלים בגלילה, כמו זריחה איטית */
const NEXT: Record<SkyPhase, SkyPhase> = { night: "dawn", dawn: "day", day: "dusk", dusk: "night" };
/** צורת הירח לפי יום בחודש העברי: מולד, מתמלא עד ט״ו, ומתמעט */
export function moonPath(day: number, r = 40): string {
  const p = (((day - 1) % 30) + 0.5) / 29.5;
  const k = Math.cos(2 * Math.PI * p); // 1 במולד, -1 במילוי
  const wax = p <= 0.5;
  const rx = Math.abs(k) * r;
  const outer = wax ? 1 : 0;
  const inner = k > 0 ? (wax ? 0 : 1) : wax ? 1 : 0;
  return `M0 ${-r} A${r} ${r} 0 0 ${outer} 0 ${r} A${rx.toFixed(2)} ${r} 0 0 ${inner} 0 ${-r}Z`;
}

const crenel = (x0: number, x1: number, y: number, w = 9, h = 7) => {
  let d = "";
  for (let x = x0; x < x1; x += w * 2) d += `h${w}v${h}h${w}v${-h}`;
  return `M${x0} ${y}${d}`;
};

/**
 * שמי ירושלים מעל דף הבית: במצב אור בוקר ושמש, במצב לילה כוכבים והירח כפי שהוא באמת לפי התאריך העברי,
 * ובמצב קלף תחריט חום. צבע השמיים משתנה לפי השעה בעיר שנבחרה, ובימים שאומרים בהם "משיב הרוח" יורד גשם דק.
 * שלוש שכבות גבעות זזות במהירות שונה בגלילה. קישוט בלבד (aria-hidden).
 */
export default function SkyScene({ fixed }: { fixed?: SkyPhase } = {}) {
  const ref = useRef<HTMLDivElement>(null);
  const [day, setDay] = useState(15);
  const [phase, setPhase] = useState<SkyPhase | undefined>(fixed);
  const [rain, setRain] = useState(false);
  useEffect(() => {
    const p = hebrewDateParts(new Date());
    if (p?.day) setDay(p.day);
    const now = new Date();
    const city = CITIES.find((c) => c.id === cityPref.get().city) ?? CITIES[0];
    if (!fixed) setPhase(skyPhase(now, dayTimes(now, city)));
    setRain(!fixed && !!siddurDay(now)?.flags.has("winter"));
    const el = ref.current;
    if (!el || !motionOk()) return;
    let raf = 0;
    const upd = () => {
      raf = 0;
      if (scrollY < 1400) el.style.setProperty("--sy", String(Math.round(scrollY)));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(upd);
    };
    addEventListener("scroll", on, { passive: true });
    return () => {
      removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, [fixed]);
  return (
    <div ref={ref} className="sky" aria-hidden data-phase={phase} data-moon-day={day}>
      {phase && <span className="sky-paint" style={{ backgroundImage: `url(/scenes/sky-${phase}.webp)` }} />}
      {phase && !fixed && <span className="sky-paint sky-rise" style={{ backgroundImage: `url(/scenes/sky-${NEXT[phase]}.webp)` }} />}
      <svg className="sky-stars" viewBox="0 0 1600 360" preserveAspectRatio="xMidYMin slice">
        {STARS.map((s, i) => (
          <circle key={i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={s.r.toFixed(2)} opacity={s.o.toFixed(2)} className={s.t ? "tw" : undefined} style={s.t ? { animationDelay: `${(i % 9) * 0.7}s` } : undefined} />
        ))}
      </svg>
      <svg className="sky-moon" viewBox="-60 -60 120 120">
        <circle r="40" className="moon-dark" />
        <path d={moonPath(day)} className="moon-lit" />
      </svg>
      <span className="sky-sun" />
      <svg className="sky-hills" viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice">
        <path className="h1" d="M0 210C160 150 300 180 430 160S720 90 900 130s330 60 460 20 190-20 240-10V420H0Z" />
        <g className="h2">
          <path d="M0 290C180 230 330 262 520 236s330-52 520-22 360 40 560-8V420H0Z" />
          {/* ברושים */}
          {[90, 118, 330, 352, 1180, 1212, 1420, 1448, 1466].map((x, i) => (
            <path key={x} d={`M${x} ${272 - (i % 3) * 10}c9 14 12 34 8 58h-16c-4-24-1-44 8-58Z`} />
          ))}
        </g>
        <g className="h3" data-old={phase ? "" : undefined}>
          {/* חומה, מגדלים ובתי אבן */}
          <path d="M0 420V352H1600V420Z" />
          <path d={`${crenel(0, 1600, 345)}V360H0Z`} />
          <path d="M210 420V300h78V420Z" /><path d={`${crenel(204, 292, 292, 8, 9)}V304H204Z`} />
          <path d="M640 420V312h54V290h64v22h46V420Z" />
          <path d="M860 420V322h86V420ZM960 420V304h62V420ZM1036 420V330h90V420Z" />
          <path d="M1290 420V286h70V420Z" /><path d={`${crenel(1284, 1364, 278, 8, 9)}V290H1284Z`} />
          <path d="M420 420V326h70v-16h48V420Z" />
        </g>
        <g className="win" data-old={phase ? "" : undefined}>
          {[[238, 330], [262, 330], [662, 332], [716, 308], [716, 336], [776, 334], [884, 344], [916, 344], [984, 326], [984, 354], [1064, 350], [1094, 350], [1316, 312], [1316, 346], [446, 344], [508, 330]].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y + 14}v-9a5 5 0 0 1 10 0v9Z`} style={{ animationDelay: `${(i * 1.7) % 7}s` }} />
          ))}
        </g>
      </svg>
      {phase && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <><img className="sky-far" src={`/scenes/wall-${phase}.webp`} alt="" width={1478} height={525} /><img className="sky-wall" src={`/scenes/wall-${phase}.webp`} alt="" width={1478} height={525} /></>
      )}
      {rain && <span className="sky-rain" />}
    </div>
  );
}
