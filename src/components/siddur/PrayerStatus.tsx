"use client";

import { useEffect, useState } from "react";
import { useCity } from "@/lib/city-pref";
import { serviceNow } from "@/lib/siddur-day";
import { fmtTime } from "@/lib/zmanim";

/** שורה דקה בראש התפילה: באיזה חלק אנחנו, כמה נשאר, ועד מתי זמנה */
export default function PrayerStatus({ id, parts, cur }: { id: string; parts: { id: string; he: string }[]; cur: string }) {
  const city = useCity(), [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); const t = setInterval(() => setNow(new Date()), 30_000); return () => clearInterval(t); }, []);
  const i = Math.max(0, parts.findIndex((p) => p.id === cur)), s = now && serviceNow(now, city), left = s?.id === id && s.until ? Math.round((s.until.getTime() - now!.getTime()) / 60_000) : null;
  return <p className="pst no-print" data-prayer-status><span><b>{parts[i]?.he}</b>{parts.length > 1 && ` · ${i + 1} מתוך ${parts.length}`}</span><span className="shrink-0 tabular-nums">{left !== null && s ? (left <= 45 ? `נשארו ${left} דק׳` : `עד ${fmtTime(s.until, city.tz)}`) : now ? fmtTime(now, city.tz) : ""}</span></p>;
}
