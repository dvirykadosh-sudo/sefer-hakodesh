"use client";

import HebDate from "@/components/kit/HebDate";
import { useMemo, useState } from "react";
import { createLocalStore, useClientValue } from "@/lib/local-store";
import { hdate, hebrewBirthday, isoOf, plus, utc } from "@/lib/hebrew-year";
import { hebrewDate, parseIso } from "@/lib/halacha-days";
import { downloadText } from "@/lib/browser-tools";

type Kind = "birth" | "azkara" | "wedding";
interface Day { id: string; name: string; kind: Kind; iso: string; evening: boolean }
const KIND: Record<Kind, [string, string]> = { birth: ["יום הולדת", "יום ההולדת של"], azkara: ["אזכרה", "אזכרה של"], wedding: ["יום נישואין", "יום הנישואין של"] };
const store = createLocalStore<Day[]>("sefer:family-days", [], (r) => (Array.isArray(r) ? r.filter((x): x is Day => !!x && typeof x.name === "string" && x.kind in KIND && /^\d{4}-\d\d-\d\d$/.test(x.iso)).slice(0, 200) : []));
const local = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
function next(d: Day, today: string, n: number): { iso: string; age: number }[] {
  const b = hdate(plus(utc(d.iso), d.evening ? 1 : 0)), y0 = Math.max(hdate(utc(today)).y, b.y + 1), out: { iso: string; age: number }[] = [];
  for (let y = y0; out.length < n && y < y0 + n + 2; y++) { const iso = isoOf(hebrewBirthday(b, y)); if (iso >= today) out.push({ iso, age: y - b.y }); }
  return out;
}
export { store as familyDaysStore, next as nextFamilyDays };
export const familyDayLabel = (d: Day) => `${KIND[d.kind][0]}: ${d.name}`;
const he = (iso: string) => { const d = parseIso(iso); return d ? hebrewDate(d) : ""; };
const civil = (iso: string) => new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "long", year: "numeric", weekday: "long", timeZone: "UTC" }).format(utc(iso));
const FIELD = "mt-1 block min-h-12 w-full rounded-lg border border-line bg-bg px-3 text-lg";

export default function FamilyDays() {
  const list = store.use(), today = useClientValue(local, ""), [f, setF] = useState<Omit<Day, "id">>({ name: "", kind: "birth", iso: "", evening: false }), [gone, setGone] = useState<Day | null>(null);
  const rows = useMemo(() => (today ? list.map((d) => ({ d, n: next(d, today, 1)[0] })).filter((x) => x.n).sort((a, b) => a.n.iso.localeCompare(b.n.iso)) : []), [list, today]);
  const ics = () => {
    const esc = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`), L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//sefer-hakodesh//family//HE", "CALSCALE:GREGORIAN"];
    for (const d of list) for (const x of next(d, today, 10)) L.push("BEGIN:VEVENT", `UID:${d.id}-${x.iso}@sefer-hakodesh`, `DTSTAMP:${today.replace(/-/g, "")}T000000Z`, `DTSTART;VALUE=DATE:${x.iso.replace(/-/g, "")}`, `DTEND;VALUE=DATE:${isoOf(plus(utc(x.iso), 1)).replace(/-/g, "")}`, `SUMMARY:${esc(`${KIND[d.kind][1]} ${d.name}`)}`, `DESCRIPTION:${esc(`${he(x.iso)}. מתחיל בערב שלפני.`)}`, "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-P1D", `DESCRIPTION:${esc(d.name)}`, "END:VALARM", "END:VEVENT");
    downloadText([...L, "END:VCALENDAR", ""].join("\r\n"), "family-days.ics", "text/calendar");
  };
  return (
    <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.3fr_1fr]" data-family-days>
      <section aria-labelledby="fd-list" className="lg:order-first">
        <h2 id="fd-list" className="font-serif text-4xl font-bold">הימים הקרובים</h2>
        {!rows.length && <p className="mt-3 text-lg text-muted">עוד לא נוספו ימים.</p>}
        <ol className="mt-4 divide-y divide-line">{rows.map(({ d, n }) => { const days = Math.round((utc(n.iso).getTime() - utc(today).getTime()) / 86_400_000); return (
          <li key={d.id} className="grid grid-cols-[1fr_auto] gap-x-4 py-5"><div><p className="font-serif text-2xl font-bold">{KIND[d.kind][1]} {d.name}</p><p className="mt-1 text-lg">{he(n.iso)}{d.kind === "birth" ? `, גיל ${n.age}` : d.kind === "azkara" ? `, ${n.age === 1 ? "שנה ראשונה" : `${n.age} שנים`}` : `, ${n.age === 1 ? "שנה" : `${n.age} שנים`}`}</p><p className="text-muted">{civil(n.iso)}. מתחיל בערב שלפני.</p></div>
            <div className="text-end"><p className="font-serif text-2xl font-bold tabular-nums">{days === 0 ? "היום" : days === 1 ? "מחר" : `בעוד ${days} ימים`}</p><button type="button" onClick={() => { setGone(d); store.set((l) => l.filter((x) => x.id !== d.id)); }} className="min-h-11 text-accent underline underline-offset-4">הסרה</button></div></li>); })}</ol>
        <div role="status">{gone && <p className="mt-3">{gone.name} הוסר מהרשימה. <button type="button" className="min-h-11 text-accent underline underline-offset-4" onClick={() => { store.set((l) => [...l, gone]); setGone(null); }}>ביטול ההסרה</button></p>}</div>
        {rows.length > 0 && <div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={ics} className="press min-h-12 rounded-lg bg-accent px-6 text-lg font-bold text-bg">קובץ ליומן, לעשר שנים</button><button type="button" onClick={() => window.print()} className="press no-print min-h-12 rounded-lg border border-line px-6 text-lg">הדפסה</button><a href="/calendar/wall" className="no-print inline-flex min-h-12 items-center text-lg text-accent underline underline-offset-4">לוח שנה לתלייה עם הימים האלה</a></div>}
      </section>
      <form className="no-print space-y-4 rounded-2xl border border-line bg-surface p-6" onSubmit={(e) => { e.preventDefault(); if (!f.name.trim() || !f.iso) return; store.set((l) => [...l, { ...f, name: f.name.trim(), id: crypto.randomUUID() }]); setF({ ...f, name: "", iso: "" }); setGone(null); }}>
        <h2 className="font-serif text-3xl font-bold">הוספת יום</h2>
        <label className="block text-lg">סוג<select className={FIELD} value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as Kind })}>{Object.entries(KIND).map(([k, [t]]) => <option key={k} value={k}>{t}</option>)}</select></label>
        <label className="block text-lg">שם<input required maxLength={60} className={FIELD} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        <label className="block text-lg">תאריך לועזי<input required type="date" min="1850-01-01" max={today || undefined} className={FIELD} value={f.iso} onChange={(e) => setF({ ...f, iso: e.target.value })} /></label>
        <HebDate value={f.iso} max={today || undefined} onChange={(iso) => setF({ ...f, iso })} />
        <label className="flex min-h-11 items-center gap-3 text-lg"><input type="checkbox" className="h-5 w-5" checked={f.evening} onChange={(e) => setF({ ...f, evening: e.target.checked })} />היה אחרי השקיעה</label>
        {f.iso && <p className="font-serif text-xl">{he(isoOf(plus(utc(f.iso), f.evening ? 1 : 0)))}</p>}
        <button className="press min-h-12 w-full rounded-lg bg-accent text-lg font-bold text-bg">הוספה</button>
        <p className="text-sm text-muted">באדר של שנה מעוברת, ובל׳ בחודש, המנהגים שונים. באזכרה שואלים רב.</p>
      </form>
    </div>
  );
}
