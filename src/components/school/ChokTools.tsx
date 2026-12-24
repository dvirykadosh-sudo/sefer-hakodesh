"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { downloadText } from "@/lib/browser-tools";
import { createLocalStore } from "@/lib/local-store";
import { reminderIcs } from "@/lib/reminders";
import PrintButton from "./PrintButton";

const done = createLocalStore<string[]>("sefer:chok", [], (r) => (Array.isArray(r) ? r.filter((x): x is string => typeof x === "string").slice(-3000) : []));
const size = createLocalStore<number>("sefer:chok-size", 1, (r) => (r === 0 || r === 1 || r === 2 || r === 3 ? r : 1));
const PX = ["1.25rem", "1.5rem", "1.9rem", "2.4rem"];

export function ChokMark({ id, label }: { id: string; label: string }) {
  const on = done.use().includes(id);
  return <label className="no-print mt-4 inline-flex min-h-11 cursor-pointer items-center gap-3 text-lg"><input type="checkbox" className="h-5 w-5" checked={on} onChange={() => done.set((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]))} /> {label}</label>;
}

export function ChokText({ children }: { children: ReactNode }) {
  return <div data-chok className="chok" style={{ ["--chok" as string]: PX[size.use()] }}>{children}</div>;
}

export default function ChokTools({ keys, days, urls, upto, current, weekUrl, week }: { keys: string[][]; days: string[]; urls: string[]; upto: number; current: number; weekUrl: string; week: boolean }) {
  const l = done.use(), s = size.use(), [time, setTime] = useState("07:30");
  const full = keys.map((k) => k.every((x) => l.includes(x))), late = days.map((_, n) => n).filter((n) => n < upto && !full[n]);
  const mine = current >= 0 ? keys[current] : keys.flat(), got = mine.filter((x) => l.includes(x)).length;
  const btn = "press inline-flex min-h-12 items-center rounded-lg border border-line px-5 font-semibold hover:border-accent disabled:opacity-60";
  return (
    <div className="no-print mt-6">
      <p role="status" className="text-lg" data-chok-state>{got === mine.length ? "סיימתם את כל החלקים." : `למדתם ${got} מתוך ${mine.length} חלקים.`}</p>
      {late.length > 0 && <p className="mt-2 text-lg" data-late>להשלמה: {late.map((n) => <Link key={n} href={urls[n]} prefetch={false} className="me-4 inline-flex min-h-11 items-center text-accent underline underline-offset-4">{days[n]}</Link>)}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className={btn} disabled={s === 3} onClick={() => size.set(s + 1)}>הגדלת הכתב</button><button type="button" className={btn} disabled={s === 0} onClick={() => size.set(s - 1)}>הקטנת הכתב</button>
        {week ? <PrintButton label="הדפסת השבוע" primary /> : <><PrintButton label="הדפסת היום" /><Link href={weekUrl} prefetch={false} className={btn}>כל השבוע להדפסה</Link></>}
      </div>
      <details className="mt-4"><summary className="min-h-11 cursor-pointer py-2 text-lg">תזכורת ליומן</summary><div className="flex flex-wrap items-end gap-3 pt-2"><label>שעה<input type="time" value={time} onChange={(e) => setTime(e.target.value || "07:30")} className="mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3" /></label><button type="button" className={btn} onClick={() => downloadText(chokIcs(time), "chok.ics", "text/calendar")}>הורדת קובץ ליומן</button></div></details>
    </div>
  );
}

/** תזכורת בכל יום מלבד שבת */
export const chokIcs = (time: string) => reminderIcs(time, location.origin, "חק לישראל").replace("RRULE:FREQ=DAILY", "RRULE:FREQ=WEEKLY;BYDAY=SU,MO,TU,WE,TH,FR").replace(/SUMMARY:.*/, "SUMMARY:חק לישראל").replace(/\/me/g, "/chok");
