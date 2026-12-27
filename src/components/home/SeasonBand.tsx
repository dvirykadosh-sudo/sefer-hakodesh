"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HOLIDAY_SCENE } from "@/components/ui/PageScene";
import { CITIES, nextFriday, shabbatTimes } from "@/lib/zmanim";
import { cityPref } from "@/lib/city-pref";
import { daysTo, HOLIDAY_INFO, inDays, nextHoliday } from "@/lib/holidays";
import { todayIso } from "@/lib/halacha-days";
import { shabbatPhase } from "@/lib/today";

type Band = { scene: string; y: string; t: string; x: string; links: [string, string][] };
const NAMES: Record<string, string> = { "rosh-hashana": "ראש השנה", "yom-kippur": "יום הכיפורים", sukkot: "סוכות", "simchat-torah": "שמחת תורה", chanukah: "חנוכה", "tu-bishvat": "ט״ו בשבט", purim: "פורים", pesach: "פסח", "lag-baomer": "ל״ג בעומר", shavuot: "שבועות", "tisha-beav": "תשעה באב" };

/** ערב שבת, שבת, מוצאי שבת, או חג בשבועיים הקרובים. בשאר הימים אין פס */
export function bandOf(now: Date, city = CITIES[0]): Band | null {
  const ph = shabbatPhase(now, shabbatTimes(nextFriday(now.getDay() === 6 ? new Date(now.getTime() - 86_400_000) : now), city));
  if (ph === "eve") return { scene: "shabbat-window", y: "85%", t: "ערב שבת", x: "עוד מעט מדליקים נרות. הכול מוכן כאן, מהזמנים ועד השולחן.", links: [["/shabbat", "מרכז השבת"], ["/siddur/kabbalat-shabbat", "קבלת שבת"], ["/shabbat/table", "דף לשולחן"]] };
  if (ph === "shabbat") return { scene: "shabbat", y: "70%", t: "שבת שלום", x: "הפרשה, השאלות לשולחן והתפילות.", links: [["/week", "פרשת השבוע"], ["/siddur/shabbat-shacharit", "שחרית לשבת"]] };
  if (ph === "after") return { scene: "havdalah", y: "14%", t: "שבוע טוב", x: "יין, בשמים ואש. מבדילים ומתחילים שבוע חדש.", links: [["/siddur/havdalah", "סדר הבדלה"], ["/week", "הפרשה הבאה"]] };
  const iso = todayIso(now), next = Object.keys(HOLIDAY_INFO).map((id) => ({ id, n: daysTo(nextHoliday(id, iso), iso) })).sort((a, b) => a.n - b.n)[0];
  if (!next || next.n > 14 || !HOLIDAY_SCENE[next.id]) return null;
  return { scene: HOLIDAY_SCENE[next.id], y: "55%", t: NAMES[next.id], x: next.n === 0 ? "היום. המקור, הסיפור וההכנות במקום אחד." : `${inDays(next.n)}. זה הזמן להתחיל להתכונן.`, links: [[`/holidays/${next.id}`, "לדף החג"], [`/kids/${next.id}`, "הסיפור לילדים"], [`/alon?g=9-12&p=${next.id}`, "עלון להדפסה"]] };
}
export default function SeasonBand() {
  const [b, setB] = useState<Band | null>(null);
  useEffect(() => setB(bandOf(new Date(), CITIES.find((c) => c.id === cityPref.get().city) ?? CITIES[0])), []);
  if (!b) return null;
  return (
    <section data-home="season" className="season" aria-labelledby="season" data-season={b.scene}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/scenes/${b.scene}.webp`} srcSet={`/scenes/${b.scene}-s.webp 800w, /scenes/${b.scene}.webp 1600w`} sizes="(max-width: 640px) 60vw, 100vw" alt="" width={1600} height={900} loading="lazy" style={{ objectPosition: `50% ${b.y}` }} />
      <div><h2 id="season" className="font-serif text-5xl font-bold sm:text-7xl">{b.t}</h2><p className="mt-3 max-w-md text-xl leading-relaxed">{b.x}</p>
        <p className="mt-6 flex flex-wrap gap-3">{b.links.map(([u, t], i) => <Link key={u} href={u} className={`press inline-flex min-h-12 items-center rounded-lg px-6 font-semibold ${i ? "border border-[#f3eddf]/60 text-[#f3eddf]" : "bg-[#f3dfa8] text-[#24160a]"}`}>{t}</Link>)}</p></div>
    </section>
  );
}
