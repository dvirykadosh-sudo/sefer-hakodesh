"use client";

import { useState } from "react";
import { createLocalStore } from "@/lib/local-store";
import { useEarlyInput } from "@/lib/early-input";
import { reviewPlan } from "@/lib/review-plan";
import PickQuiz from "./PickQuiz";
import PrintButton from "./PrintButton";

interface Unit { id: string; he: string; book: string; s: string; q: [string, string][]; d: string }
const done = createLocalStore<string[]>("sefer:practice", [], (r) => (Array.isArray(r) ? r.filter((x): x is string => typeof x === "string") : []));
const day = (iso: string) => new Intl.DateTimeFormat("he-IL", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

export default function Practice({ list, today }: { list: Unit[]; today: string }) {
  const known = done.use(), books = [...new Set(list.map((u) => u.book))];
  const [book, setBook] = useState(books[0]), [exam, setExam] = useState("");
  const early = useEarlyInput(setExam);
  const units = list.filter((u) => u.book === book), plan = exam ? reviewPlan(units, today, exam) : [];
  const box = "mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3";
  return (
    <>
      <div className="no-print mt-6 flex flex-wrap items-end gap-3"><label>חומש<select className={box} value={book} onChange={(e) => setBook(e.target.value)}>{books.map((b) => <option key={b}>{b}</option>)}</select></label><label>יום המבחן<input ref={early} type="date" min={today} className={box} value={exam} onChange={(e) => setExam(e.target.value)} data-exam-day /></label><PrintButton label="הדפסה" /></div>
      {exam && !plan.length && <p role="alert" className="mt-4 text-lg">בחרו תאריך ממחר ועד שנה קדימה.</p>}
      {plan.length > 0 && <section className="mt-10" aria-labelledby="pr-p"><h2 id="pr-p" className="font-serif text-3xl font-bold">לוח החזרה</h2><ol className="tl mt-3" data-plan>{plan.map((d) => <li key={d.iso}><b className="text-accent">{day(d.iso)}</b><span className="text-lg">{d.units.length ? d.units.map((u) => u.he).join(", ") : "חזרה כללית על כל השאלות"}</span></li>)}</ol></section>}
      <PickQuiz key={book} title={`מבחן לדוגמה, חומש ${book}`} ask="עשר דקות לכל המבחן." minutes={10} count={12} pairs={units.flatMap((u) => u.q.map(([q, a]) => ({ q: `פרשת ${u.he}: ${q}`, a })))} />
      <section className="mt-12" aria-labelledby="pr-u"><h2 id="pr-u" className="font-serif text-3xl font-bold">חומש {book}</h2><p className="mt-1 text-muted" role="status">חזרתם על {units.filter((u) => known.includes(u.id)).length} מתוך {units.length} פרשות</p>
        <ul className="mt-2">{units.map((u) => <li key={u.id} className="break-inside-avoid border-b border-line py-7"><h3 className="font-serif text-2xl font-bold">פרשת {u.he}</h3><p className="mt-2 text-lg leading-loose">{u.s}</p>
          <ul className="mt-3">{u.q.map(([q, a]) => <li key={q}><details><summary className="min-h-11 cursor-pointer py-2 text-lg font-semibold">{q}</summary><p className="pb-3 ps-5 text-lg">{a}</p></details></li>)}</ul><p className="mt-2 text-lg"><b>שאלת עומק:</b> {u.d}</p>
          <label className="no-print mt-3 inline-flex min-h-11 cursor-pointer items-center gap-3"><input type="checkbox" className="h-5 w-5" checked={known.includes(u.id)} onChange={() => done.set((l) => (l.includes(u.id) ? l.filter((x) => x !== u.id) : [...l, u.id]))} /> חזרתי על פרשת {u.he}</label></li>)}</ul></section>
    </>
  );
}
