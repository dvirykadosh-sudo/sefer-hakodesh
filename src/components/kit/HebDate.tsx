"use client";

import { useState } from "react";
import InfoDialog from "@/components/ui/InfoDialog";
import { holidayOn } from "@/data/holidays";
import { hdate, isoOf, plus, utc } from "@/lib/hebrew-year";
import { hebrewDateParts } from "@/lib/lashon";
import { toHebrewNumeral } from "@/lib/refs";

const local = (d: Date) => new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
const first = (d: Date) => plus(d, 1 - hdate(d).d);
/** בחירת יום מלוח עברי, עם שמות החגים. value ו-onChange בתאריך לועזי (yyyy-mm-dd) */
export default function HebDate({ value, onChange, min, max, label = "בחירה בלוח העברי" }: { value: string; onChange: (iso: string) => void; min?: string; max?: string; label?: string }) {
  const [at, setAt] = useState<string | null>(null);
  const today = () => { const n = new Date(); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`; };
  const start = at ? first(utc(at)) : null, days: Date[] = [];
  if (start) for (let d = start; days.length < 30 && (days.length === 0 || hdate(d).d !== 1); d = plus(d, 1)) days.push(d);
  const go = (n: number) => { if (!start) return; let d = start; for (let i = 0; i < Math.abs(n); i++) d = n > 0 ? first(plus(d, 32)) : first(plus(d, -2)); if (d.getUTCFullYear() > 1800 && d.getUTCFullYear() < 2200) setAt(isoOf(d)); };
  const h = start && hebrewDateParts(local(start)), Y = h?.text.split(" ").pop();
  return (
    <>
      <button type="button" className="btn btn-2" onClick={() => setAt(/^\d{4}-\d\d-\d\d$/.test(value) ? value : today())} data-heb-date>{label}</button>
      {start && h && <InfoDialog title="בחירת יום" onClose={() => setAt(null)}>
        <div className="hd-top"><button type="button" className="btn btn-3" onClick={() => go(-1)} aria-label="החודש הקודם">›</button><b role="status">{h.monthHe} {Y}</b><button type="button" className="btn btn-3" onClick={() => go(1)} aria-label="החודש הבא">‹</button></div>
        <ul className="hd-g" aria-label={`${h.monthHe} ${Y}`}>{["א", "ב", "ג", "ד", "ה", "ו", "ש"].map((x) => <li key={x} aria-hidden className="hd-w">{x}׳</li>)}
          {days.map((d, i) => { const iso = isoOf(d), f = holidayOn(local(d), hebrewDateParts), off = (min && iso < min) || (max && iso > max); return <li key={iso} style={i ? undefined : { gridColumnStart: d.getUTCDay() + 1 }}><button type="button" disabled={!!off} aria-pressed={iso === value} data-fest={f ? "" : undefined} aria-label={`${toHebrewNumeral(i + 1)} ב${h.monthHe}, ${d.getUTCDate()}.${d.getUTCMonth() + 1}.${d.getUTCFullYear()}${f ? `, ${f.holiday.he}` : ""}`} onClick={() => { onChange(iso); setAt(null); }}><b>{toHebrewNumeral(i + 1).replace(/[׳״]/g, "")}</b><small>{d.getUTCDate()}</small></button></li>; })}</ul>
        <p className="mt-3 min-h-7 text-muted">{[...new Set(days.map((d) => holidayOn(local(d), hebrewDateParts)?.holiday.he).filter(Boolean))].join(", ")}</p>
        <div className="mt-3 flex flex-wrap gap-2"><button type="button" className="btn btn-3" onClick={() => go(isYearBack(start))}>שנה אחורה</button><button type="button" className="btn btn-3" onClick={() => setAt(today())}>היום</button><label className="ms-auto inline-flex items-center gap-2">שנה לועזית<input type="number" inputMode="numeric" min={1850} max={2150} className="!w-28" defaultValue={start.getUTCFullYear()} onChange={(e) => { const y = Number(e.target.value); if (y >= 1850 && y <= 2150) setAt(`${y}-${isoOf(start).slice(5, 8)}15`); }} /></label></div>
      </InfoDialog>}
    </>
  );
}
/** כמה חודשים יש בשנה העברית שלפני התאריך */
function isYearBack(d: Date): number { const m = hdate(d); let n = 0, x = d; do { x = first(plus(x, -2)); n--; } while (n > -13 && hdate(x).m !== m.m); return n < -13 ? -12 : n; }
