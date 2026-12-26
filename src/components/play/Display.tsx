"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PARASHOT } from "@/data/parashot";
import { hebrewDate } from "@/lib/browser-tools";
import { cityPref, useCity } from "@/lib/city-pref";
import { isoOf, parashaOf, plus, utc } from "@/lib/hebrew-year";
import { createLocalStore } from "@/lib/local-store";
import { shabbatPhase, untilText } from "@/lib/today";
import { useWakeLock } from "@/lib/wake-lock";
import { CITIES, dayTimes, fmtTime, nextFriday, shabbatTimes } from "@/lib/zmanim";
import { Ambience } from "./games";

const board = createLocalStore<{ name: string; msg: string; look?: "gate" }>("sefer:display", { name: "", msg: "" });
const BG = ["kotel", "olive", "vineyard", "alley", "synagogue", "path", "zeraim", "shabbat-window"];
/** מסך לתלייה: שעון, תאריך, פרשה, זמני היום והודעות. מתאים לבית הכנסת, לבית ולשומר מסך */
export default function Display({ verses }: { verses: [string, string][] }) {
  const city = useCity(), b = board.use(), box = useRef<HTMLDivElement>(null), [now, setNow] = useState<Date | null>(null), [full, setFull] = useState(false);
  useWakeLock(full);
  useEffect(() => { setNow(new Date()); const t = setInterval(() => setNow(new Date()), 1000), f = () => setFull(!!document.fullscreenElement); document.addEventListener("fullscreenchange", f); return () => { clearInterval(t); document.removeEventListener("fullscreenchange", f); }; }, []);
  const n = now ? Math.floor(now.getTime() / 45_000) : 0;
  const d = now && dayTimes(now, city), fri = now && nextFriday(now.getDay() === 6 ? new Date(now.getTime() - 86_400_000) : now), sh = fri && shabbatTimes(fri, city), ph = now && sh ? shabbatPhase(now, sh) : "week";
  const sat = fri && plus(utc(isoOf(new Date(Date.UTC(fri.getFullYear(), fri.getMonth(), fri.getDate(), 12)))), ph === "after" ? 8 : 1);
  const par = sat ? parashaOf(sat).map((i) => PARASHOT[i - 1]?.he).filter(Boolean).join("־") : "";
  const rows: [string, Date | null | undefined][] = d ? [["עלות השחר", d.alot], ["הנץ החמה", d.sunrise], ["שקיעה", d.sunset], ["צאת הכוכבים", d.tzeit], ["הדלקת נרות", sh?.candles], ["צאת השבת", sh?.havdalah]] : [];
  const f = "mt-1 block min-h-12 w-full rounded-lg border border-line bg-surface px-3 text-lg", v = verses[n % verses.length];
  return (
    <>
      <div ref={box} className="display-board mt-8" data-display={ph} data-look={b.look}>
        <span className="display-bg" key={n % BG.length} style={{ backgroundImage: `url(/scenes/${ph === "eve" || ph === "shabbat" ? "shabbat-window" : BG[n % BG.length]}.webp)` }} aria-hidden />
        <div className="display-in">
          {b.look === "gate" && <p className="d-gate">{ph === "shabbat" || ph === "eve" ? "ברוכים הבאים בשם ה׳" : "ברוכים הבאים לבית המדרש"}</p>}
          <p className="d-name">{b.name || (ph === "shabbat" ? "שבת שלום" : ph === "after" ? "שבוע טוב" : b.look === "gate" ? "בית המדרש" : "ברוכים הבאים")}</p>
          <p className="d-clock" suppressHydrationWarning>{now ? new Intl.DateTimeFormat("he-IL", { hour: "2-digit", minute: "2-digit", timeZone: city.tz }).format(now) : "\u00a0"}</p>
          <p className="d-date">{now && hebrewDate(now)}{par && ` · פרשת ${par}`}</p>
          <dl className="d-times">{rows.map(([t, x]) => <div key={t}><dt>{t}</dt><dd>{fmtTime(x ?? null, city.tz)}</dd></div>)}</dl>
          {now && sh?.candles && (ph === "week" || ph === "eve") && <p className="d-left">שבת נכנסת בעוד {untilText(sh.candles.getTime() - now.getTime())}</p>}
          {b.msg ? <p className="d-msg">{b.msg}</p> : <p className="d-verse">{v[0]}<small>{v[1]}</small></p>}
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-4"><button type="button" className="press min-h-12 rounded-lg bg-accent px-6 text-lg font-semibold text-bg" onClick={() => void box.current?.requestFullscreen?.().catch(() => {})}>מסך מלא</button><Ambience /><button type="button" className="btn btn-2" aria-pressed={b.look === "gate"} onClick={() => board.set({ ...b, look: b.look === "gate" ? undefined : "gate" })} data-gate-look>{b.look === "gate" ? "חזרה למראה הרגיל" : "מראה חגיגי לכניסה"}</button></div>
      <div className="mt-8 grid gap-5 text-lg sm:grid-cols-3"><label>שם בית הכנסת או המשפחה<input className={f} maxLength={50} value={b.name} onChange={(e) => board.set({ ...b, name: e.target.value })} /></label><label>הודעה<input className={f} maxLength={140} placeholder="שיעור בשעה 20:00" value={b.msg} onChange={(e) => board.set({ ...b, msg: e.target.value })} /></label><label>עיר<select className={f} value={city.id} onChange={(e) => cityPref.set((p) => ({ ...p, city: e.target.value }))}>{CITIES.map((c) => <option key={c.id} value={c.id}>{c.he}</option>)}</select></label></div>
      <p className="mt-5 max-w-2xl leading-relaxed text-muted">יוצאים ממסך מלא במקש Esc. במסך מלא המכשיר לא נכבה, אם הדפדפן מאפשר. את המסך לשבת מכינים ומפעילים לפני כניסתה, ושואלים רב איך נכון לעשות זאת. הזמנים מחושבים, ופועלים לפי לוח הקהילה. <Link href="/calendar" className="text-accent underline underline-offset-4">כל זמני היום</Link></p>
    </>
  );
}
