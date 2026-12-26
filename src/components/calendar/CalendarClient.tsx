"use client";

import TearDay from "./TearDay";
import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useEffect, useState } from "react";
import { monthGrid } from "@/lib/progress-extras";
import { hebrewDateParts } from "@/lib/lashon";
import { HOLIDAY_ICONS, ORDINAL_DAY, holidayOn } from "@/data/holidays";
import { readableHalachaRef } from "@/lib/ref-text";
import { yahrzeitsOn } from "@/data/yahrzeits";
import { studyHref, toHebrewNumeral } from "@/lib/refs";

type DailyItem = { titleEn: string; titleHe: string; displayHe: string; studyRef: string | null };
const dayKeyOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** הלימודים היומיים (דף יומי, רמב״ם, משנה יומית…) ליום שנבחר — מ-Sefaria דרך /api/daily */
function DayLearning({ date }: { date: Date }) {
  const key = dayKeyOf(date);
  const [state, setState] = useState<{ key: string; items?: DailyItem[]; error?: boolean } | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let alive = true;
    setState({ key });
    fetch(`/api/daily?date=${key}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { items?: DailyItem[] }) => alive && setState({ key, items: d.items ?? [] }))
      .catch(() => alive && setState({ key, error: true }));
    return () => {
      alive = false;
    };
  }, [key, retry]);
  if (!state || state.key !== key || (!state.items && !state.error)) return <p className="mt-3 text-sm text-muted">טוען את הלימודים ליום הזה…</p>;
  if (state.error)
    return (
      <p className="mt-3 text-sm" role="alert">
        לא הצלחנו לטעון את הלימודים (אין חיבור ל-Sefaria).{" "}
        <button type="button" onClick={() => setRetry((n) => n + 1)} className="font-semibold text-accent underline">
          נסו שוב
        </button>
      </p>
    );
  if (!state.items?.length) return <p className="mt-3 text-sm text-muted">אין לימודים רשומים ליום הזה.</p>;
  return (
    <ul className="mt-3 grid gap-2 sm:grid-cols-2" data-calendar-learning>
      {state.items.map((x) => ({ ...x, displayHe: readableHalachaRef(x.displayHe) })).map((i) => (
        <li key={i.titleEn}>
          {i.studyRef ? (
            <Link href={studyHref(i.studyRef)} className="press block rounded-xl border border-line px-3 py-2 hover:border-gold">
              <span className="block text-xs text-muted">{i.titleHe}</span>
              <span className="font-serif font-bold">{i.displayHe}</span>
            </Link>
          ) : (
            <span className="block rounded-xl border border-line px-3 py-2">
              <span className="block text-xs text-muted">{i.titleHe}</span>
              <span className="font-serif font-bold">{i.displayHe}</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

const WD = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"];
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export default function CalendarClient() {
  // הכול מחושב בדפדפן — לפי התאריך המקומי של המשתמש
  const [today, setToday] = useState<Date | null>(null);
  const [off, setOff] = useState(0);
  const [sel, setSel] = useState<Date | null>(null);
  useEffect(() => {
    const t = new Date();
    setToday(t);
    setSel(t);
  }, []);
  if (!today) return <p className="mt-8 text-center text-muted">טוען לוח…</p>;
  const d0 = new Date(today.getFullYear(), today.getMonth() + off, 1);
  const weeks = monthGrid(d0.getFullYear(), d0.getMonth());
  const title = new Intl.DateTimeFormat("he-IL", { month: "long", year: "numeric" }).format(d0);
  const first = hebrewDateParts(d0);
  const last = hebrewDateParts(new Date(d0.getFullYear(), d0.getMonth() + 1, 0));
  const heSpan = first && last ? (first.monthHe === last.monthHe ? first.monthHe : `${first.monthHe}–${last.monthHe}`) + ` ${first.text.split(" ").pop()}` : "";
  const selParts = sel ? hebrewDateParts(sel) : null;
  const selHoliday = sel ? holidayOn(sel, hebrewDateParts) : null;

  return (
    <div className="mt-6" data-calendar>
      <div className="mb-3 flex items-center justify-between gap-2">
        <button type="button" onClick={() => setOff((o) => o - 1)} disabled={off <= -12} className="press rounded-lg border border-line px-3 py-1 hover:border-accent disabled:opacity-60">
          › הקודם
        </button>
        <h2 className="text-center font-serif text-2xl font-bold" aria-live="polite">
          {title}
          <span className="block text-sm font-normal text-muted">{heSpan}</span>
        </h2>
        <button type="button" onClick={() => setOff((o) => o + 1)} disabled={off >= 12} className="press rounded-lg border border-line px-3 py-1 hover:border-accent disabled:opacity-60">
          הבא ‹
        </button>
      </div>
      {off !== 0 && (
        <p className="mb-2 text-center">
          <button type="button" onClick={() => (setOff(0), setSel(today))} className="text-sm font-semibold text-accent underline">
            חזרה להיום
          </button>
        </p>
      )}
      <table className="w-full table-fixed border-separate border-spacing-1 text-center">
        <caption className="sr-only">
          {title} — {heSpan}
        </caption>
        <thead>
          <tr>
            {WD.map((w) => (
              <th key={w} scope="col" className="text-sm font-semibold text-muted">
                {w}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((w, i) => (
            <tr key={i}>
              {w.map((d, j) => {
                if (!d) return <td key={j} />;
                const p = hebrewDateParts(d);
                const h = holidayOn(d, hebrewDateParts);
                const isToday = sameDay(d, today);
                const isSel = sel && sameDay(d, sel);
                return (
                  <td key={j} className="p-0">
                    <button
                      type="button"
                      onClick={() => setSel(d)}
                      aria-pressed={!!isSel}
                      aria-label={`${p ? toHebrewNumeral(p.day) + " " : ""}${d.getDate()} ${h ? `${h.holiday.he} ` : ""}— ${p?.text ?? ""}${isToday ? " (היום)" : ""}`}
                      data-day={d.getDate()}
                      data-holiday-day={h?.holiday.id}
                      className={`flex h-16 w-full flex-col items-center justify-center rounded-xl border text-sm transition sm:h-24 ${isSel ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-accent"} ${isToday ? "ring-2 ring-gold" : ""} ${j === 6 ? "font-semibold text-gold" : ""}`}
                    >
                      <span className="font-serif text-lg sm:text-2xl">{p ? toHebrewNumeral(p.day) : ""}</span>{" "}
                      <span className="text-[11px] text-muted">{d.getDate()}</span>{" "}
                      {h && (
                        <span className="max-w-full text-xs text-gold" aria-hidden>
                          <span className="sm:hidden"><Icon name={HOLIDAY_ICONS[h.holiday.id] ?? "calendar"} /></span>
                          <span className="hidden truncate px-1 sm:block">{h.holiday.he}</span>
                        </span>
                      )}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {sel && (
        <section className="mt-6 rounded-2xl border border-line bg-surface p-5" aria-live="polite" data-calendar-day>
          {selParts && <TearDay he={toHebrewNumeral(selParts.day)} month={selParts.monthHe} civil={new Intl.DateTimeFormat("he-IL", { weekday: "long", day: "numeric", month: "long" }).format(sel)} onMove={(n) => { const d = new Date(sel.getFullYear(), sel.getMonth(), sel.getDate() + n), o = (d.getFullYear() - today.getFullYear()) * 12 + d.getMonth() - today.getMonth(); if (Math.abs(o) > 12) return; setSel(d); setOff(o); }} />}
          <h2 className="font-serif text-2xl font-bold">
            {selParts?.text}
            <span className="block text-sm font-normal text-muted">{new Intl.DateTimeFormat("he-IL", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(sel)}</span>
          </h2>
          {selHoliday && (
            <p className="mt-3 text-lg">
              <Icon name={HOLIDAY_ICONS[selHoliday.holiday.id] ?? "calendar"} /> <b>{selHoliday.holiday.he}</b>
              {selHoliday.day && selHoliday.day > 1 ? ` — היום ${ORDINAL_DAY[selHoliday.day]}` : ""}
            </p>
          )}
          {yahrzeitsOn(selParts).length > 0 && (
            <div className="mt-3" data-yahrzeits>
              <h3 className="font-bold">יום הפטירה של</h3>
              <ul className="mt-1 space-y-0.5">
                {yahrzeitsOn(selParts).map((y) => (
                  <li key={y.he}>
                    <b>{y.he}</b> <span className="text-muted">· {y.known}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-1 text-xs text-muted">לפי דפי ימי השנה בוויקיפדיה העברית.</p>
            </div>
          )}
          <h3 className="mt-4 font-bold">הלימודים היומיים</h3>
          <DayLearning date={sel} />
          <ul className="mt-3 flex flex-wrap gap-2 text-sm">
            {selHoliday && (
              <li>
                <Link href={`/ask?q=${encodeURIComponent(`מקורות ל${selHoliday.holiday.he}`)}`} className="press inline-block rounded-lg border border-line px-3 py-1 hover:border-gold">
                  מקורות ל{selHoliday.holiday.he}
                </Link>
              </li>
            )}
            {sameDay(sel, today) && (
              <>
                <li>
                  <Link href={`/ask?q=${encodeURIComponent("זמני היום")}`} className="press inline-block rounded-lg border border-line px-3 py-1 hover:border-gold">
                    זמני היום
                  </Link>
                </li>
              </>
            )}
            {sel.getDay() === 6 || sel.getDay() === 5 ? (
              <li>
                <Link href={`/ask?q=${encodeURIComponent("פרשת השבוע")}`} className="press inline-block rounded-lg border border-line px-3 py-1 hover:border-gold">
                  פרשת השבוע
                </Link>
              </li>
            ) : null}
          </ul>
        </section>
      )}
    </div>
  );
}
