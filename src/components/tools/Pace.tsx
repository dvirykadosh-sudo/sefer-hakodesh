"use client";

import HebDate from "@/components/kit/HebDate";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BOOKS, bookUnits, CORPORA, CORPUS_LABELS, findBook, sectionNoun, sectionNounPlural } from "@/lib/catalog";
import { addDays, gregDate, parseIso, todayIso } from "@/lib/halacha-days";
import { hebrewDateParts } from "@/lib/lashon";
import { useClientValue } from "@/lib/local-store";
import { createPlan } from "@/lib/plans";
import { toast } from "@/lib/toast";

const F = "mt-1 block min-h-12 w-full rounded-lg border border-line bg-surface px-3 text-lg", today = () => todayIso();
const when = (iso: string) => { const d = parseIso(iso)!; return `${hebrewDateParts(d)?.text ?? ""} (${gregDate(d)})`; };
/** ימי לימוד מהיום ועד התאריך, כולל, עם או בלי שבתות */
export const studyDays = (from: string, to: string, shabbat: boolean) => { let n = 0; for (let i = 0; i < 4000; i++) { const x = addDays(from, i); if (x > to) break; if (shabbat || parseIso(x)!.getDay() !== 6) n++; } return n; };
export default function Pace() {
  const router = useRouter(), t = useClientValue(today, ""), [en, setEn] = useState("Mishnah Berakhot"), [done, setDone] = useState(0), [end, setEnd] = useState(""), [sh, setSh] = useState(true), [per, setPer] = useState(1), [miss, setMiss] = useState(5), [over, setOver] = useState(10);
  if (!t) return null;
  const b = findBook(en)!, units = bookUnits(b), left = Math.max(0, units.length - done), to = end || addDays(t, 30), days = to >= t ? studyDays(t, to, sh) : 0, need = days ? Math.ceil(left / days) : 0, one = sectionNoun(b), many = sectionNounPlural(b), U = (n: number) => (n === 1 ? `${one} אחד`.replace(/^(משנה|הלכה|מצווה|פיסקא) אחד$/, "$1 אחת") : `${n.toLocaleString("he-IL")} ${many}`);
  const finish = need ? Math.ceil(left / need) : 0, extra = (per * miss) / Math.max(1, over), full = Math.ceil(per + extra);
  const num = (v: string, max: number, min = 0) => Math.min(max, Math.max(min, Math.floor(Number(v)) || min));
  return (
    <div className="mt-10 grid gap-14" data-pace>
      <section><h2 className="font-serif text-4xl font-bold">מתי רוצים לסיים</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <label className="text-lg">הספר<select value={en} onChange={(e) => { setEn(e.target.value); setDone(0); }} className={F}>{CORPORA.map((c) => <optgroup key={c} label={CORPUS_LABELS[c]}>{BOOKS.filter((x) => x.corpus === c).map((x) => <option key={x.en} value={x.en}>{x.he}</option>)}</optgroup>)}</select></label>
          <label className="text-lg">כמה כבר למדתם, מתוך {units.length.toLocaleString("he-IL")}<input type="number" inputMode="numeric" min={0} max={units.length} value={done} onChange={(e) => setDone(num(e.target.value, units.length))} className={F} /></label>
          <label className="text-lg">תאריך הסיום<input type="date" min={t} max={addDays(t, 3650)} value={to} onChange={(e) => setEnd(e.target.value)} className={F} /></label>
          <label className="flex min-h-12 items-center gap-3 self-end text-lg"><input type="checkbox" checked={sh} onChange={(e) => setSh(e.target.checked)} className="h-6 w-6 accent-[var(--color-accent)]" />לומדים גם בשבת</label></div>
        <div role="status" className="mt-8 border-y border-line py-8" data-pace-out>{!left ? <p className="font-serif text-4xl font-bold">סיימתם. יישר כוח!</p> : !days ? <p className="text-xl">בחרו תאריך מהיום והלאה.</p> : <><p className="font-serif text-5xl font-bold">{U(need)} ביום</p><p className="mt-3 text-xl text-muted">נשארו {U(left)} ו־{days === 1 ? "יום לימוד אחד" : `${days.toLocaleString("he-IL")} ימי לימוד`}, עד {when(to)}.{finish < days && ` בקצב הזה מסיימים ${days - finish === 1 ? "יום אחד" : `${days - finish} ימים`} קודם.`}</p>{need > 20 && <p className="mt-3 text-lg">זה קצב מהיר מאוד. כדאי לשקול תאריך רחוק יותר.</p>}</>}</div>
        {left > 0 && days > 0 && need <= 20 && <button type="button" className="press mt-5 min-h-12 rounded-lg bg-accent px-7 text-lg font-bold text-bg" onClick={() => { createPlan({ title: `${b.he} (${CORPUS_LABELS[b.corpus]})`, emoji: "📌", books: [], units: units.slice(done), perDay: need }); toast("התוכנית נוספה"); router.push("/plans"); }}>פתיחת תוכנית בקצב הזה</button>}</section>
      <section><h2 className="font-serif text-4xl font-bold">השלמת פיגור</h2><p className="mt-1 text-lg text-muted">חוזרים למסלול לאט, בלי לדלג ובלי להתייאש.</p>
        <div className="mt-4 grid gap-5 sm:grid-cols-3">{([["כמה לומדים בכל יום", per, setPer, 50], ["כמה ימים החסרתם", miss, setMiss, 400], ["בכמה ימים להשלים", over, setOver, 400]] as const).map(([l, v, set, max]) => <label key={l} className="text-lg">{l}<input type="number" inputMode="numeric" min={1} max={max} value={v} onChange={(e) => set(num(e.target.value, max, 1))} className={F} /></label>)}</div>
        <p role="status" className="mt-6 text-2xl leading-relaxed" data-catch>במקום {per} ביום, לומדים <b className="text-gold">{full}</b> ביום במשך {Math.ceil((per * miss) / Math.max(1, full - per))} ימים, וחוזרים ל־{per} ביום.</p></section>
    </div>
  );
}
