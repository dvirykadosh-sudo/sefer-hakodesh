"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PARASHOT } from "@/data/parashot";
import { useCity } from "@/lib/city-pref";
import { isoOf, parashaOf, plus, utc } from "@/lib/hebrew-year";
import { hebrewDate } from "@/lib/browser-tools";
import { serviceNow } from "@/lib/siddur-day";
import { fmtTime, nextFriday, shabbatTimes } from "@/lib/zmanim";
import { shabbatPhase, untilText, weekShare } from "@/lib/today";

const HOLD = "min-h-[5.5rem] sm:min-h-12";

/** שעון חול: החול שלמעלה הוא מה שנשאר מימות השבוע עד כניסת השבת */
function Hourglass({ share }: { share: number }) {
  const top = 9 * (1 - share), low = 9 * share;
  return (
    <svg viewBox="0 0 20 28" width="17" height="24" aria-hidden className="shrink-0 text-gold" data-hourglass={share.toFixed(2)}>
      <path d="M3 2h14M3 26h14M5 2c0 7 4 8 4 12s-4 5-4 12M15 2c0 7-4 8-4 12s4 5 4 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <clipPath id="hg-t"><path d="M5.6 2h8.8c0 7-3.6 8-4.4 11.6C9.200 10 5.600 9 5.600 2Z" /></clipPath>
      <clipPath id="hg-b"><path d="M5.6 26h8.800c0-7-3.600-7-4.400-11C9.200 19 5.600 19 5.600 26Z" /></clipPath>
      <rect clipPath="url(#hg-t)" x="4" width="12" y={13 - top} height={top} fill="currentColor" />
      <rect clipPath="url(#hg-b)" x="4" width="12" y={26 - low} height={low} fill="currentColor" />
    </svg>
  );
}

const Flame = ({ x, d }: { x: number; d: string }) => <path className="flame" style={{ animationDelay: d }} d={`M${x} 2c3 4 3.400 6 0 9c-3.400-3-3-5 0-9Z`} />;
const Candles = () => (
  <svg viewBox="0 0 34 30" width="30" height="26" aria-hidden className="shrink-0" data-candles>
    <g fill="#ffcf6b"><Flame x={9} d="0s" /><Flame x={25} d="-1.300s" /></g>
    <path d="M6 13h6v13H6zM22 13h6v13h-6z" fill="#f6eedb" /><path d="M3 26h12v2H3zM19 26h12v2H19z" fill="currentColor" className="text-gold" />
  </svg>
);
const Havdalah = () => (
  <svg viewBox="0 0 20 32" width="18" height="28" aria-hidden className="shrink-0" data-havdalah>
    <g fill="#ffcf6b"><Flame x={10} d="0s" /></g>
    <path d="M7 12c6 3 6 5 0 8s-1 6 3 9M13 12c-6 3-6 5 0 8s1 6-3 9" fill="none" stroke="#8fb7ef" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

/** פס "היום" בראש דף הבית: התאריך, הפרשה, התפילה שזמנה עכשיו והזמן עד כניסת השבת. מחושב כולו במכשיר */
export default function TodayStrip({ names }: { names: Record<string, string> }) {
  const city = useCity();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);
  if (!now) return <div className={HOLD} aria-hidden />;
  const s = serviceNow(now, city);
  const fri = nextFriday(now.getDay() === 6 ? new Date(now.getTime() - 86_400_000) : now);
  const times = shabbatTimes(fri, city);
  const phase = shabbatPhase(now, times);
  const sat = plus(utc(isoOf(new Date(Date.UTC(fri.getFullYear(), fri.getMonth(), fri.getDate(), 12)))), phase === "after" ? 8 : 1);
  const par = parashaOf(sat).map((n) => PARASHOT[n - 1]?.he).filter(Boolean).join("־");
  const item = "inline-flex min-h-11 items-center gap-2 hover:text-accent";
  return (
    <div className={`${HOLD} flex flex-wrap content-center items-center justify-center gap-x-7 text-[.95rem]`} data-today={phase}>
      <Link href="/calendar" className={item}>{hebrewDate(now)}</Link>
      {par && <Link href="/week" className={item}>פרשת {par}</Link>}
      <Link href={`/siddur/${s.id}`} className={item}>{names[s.id] ?? "סידור"}{s.until && <span className="text-muted">עד {fmtTime(s.until, city.tz)}</span>}</Link>
      <Link href={phase === "after" ? "/siddur/havdalah" : "/shabbat"} className={item}>
        {phase === "eve" ? <Candles /> : phase === "after" ? <Havdalah /> : <Hourglass share={phase === "shabbat" ? 1 : weekShare(now, times)} />}
        {phase === "shabbat" ? <>שבת שלום<span className="text-muted">צאת השבת {fmtTime(times.havdalah, city.tz)}</span></>
          : phase === "after" ? "שבוע טוב, סדר הבדלה"
          : <>{phase === "eve" ? "הדלקת נרות" : "כניסת השבת"} {fmtTime(times.candles, city.tz)}{times.candles && <span className="text-muted">בעוד {untilText(times.candles.getTime() - now.getTime())}</span>}</>}
      </Link>
    </div>
  );
}
