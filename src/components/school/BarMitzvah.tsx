"use client";

import HebDate from "@/components/kit/HebDate";
import Link from "next/link";
import { useState } from "react";
import { useEarlyInput } from "@/lib/early-input";
import { hebrewDate } from "@/lib/browser-tools";
import { mitzvah } from "@/lib/hebrew-year";

interface Par { id: string; he: string; code: string; verse: string; ask: string }
const PREP: [string, string, boolean][] = [
  ["שנה לפני", "קוראים את הפרשה פעם אחת מתחילתה ועד סופה, ומחליטים עם המשפחה ועם הרב מה קוראים בציבור.", false],
  ["תשעה חודשים לפני", "מתחילים ללמוד את הקריאה עם הטעמים, קטע אחד בכל שבוע.", true],
  ["חצי שנה לפני", "בוחרים שאלה אחת מהפרשה שמעניינת אתכם. היא תהיה הלב של הדרשה.", false],
  ["שלושה חודשים לפני", "בוחרים מעשה חסד קבוע ומתחילים בו כבר עכשיו.", false],
  ["חודשיים לפני", "לומדים את הלכות תפילין, ומזמינים או בודקים תפילין אצל סופר מומחה.", true],
  ["חודש לפני", "מתרגלים הנחת תפילין לפי מנהג הקהילה, וכותבים את הדרשה.", true],
  ["חודש לפני", "כותבים את הדרשה ומתרגלים אותה מול המשפחה.", false],
  ["שבוע לפני", "חוזרים על הכול ברוגע, ואומרים תודה למי שליווה אתכם.", false],
];
const greg = (d: Date) => new Intl.DateTimeFormat("he", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d);

export default function BarMitzvah({ list }: { list: Par[] }) {
  const [date, setDate] = useState("");
  const early = useEarlyInput(setDate);
  const [girl, setGirl] = useState(false);
  const [eve, setEve] = useState(false);
  const year = Number(date.slice(0, 4));
  const ok = /^\d{4}-\d\d-\d\d$/.test(date) && year >= 1920 && year <= 2100;
  const r = ok ? mitzvah(date, girl, eve) : null;
  const pars = r?.parasha.map((n) => list[n - 1]) ?? [];
  const radio = "inline-flex min-h-12 cursor-pointer items-center gap-2";
  return (
    <>
      <form className="mt-8 flex flex-wrap items-end gap-x-8 gap-y-4" onSubmit={(e) => e.preventDefault()}>
        <fieldset className="flex gap-6"><legend className="sr-only">בר או בת מצווה</legend>
          <label className={radio}><input type="radio" name="who" checked={!girl} onChange={() => setGirl(false)} /> בר מצווה</label>
          <label className={radio}><input type="radio" name="who" checked={girl} onChange={() => setGirl(true)} /> בת מצווה</label>
        </fieldset>
        <label>תאריך לידה<input ref={early} type="date" min="1920-01-01" max="2100-12-31" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3" data-bm-date /></label>
        <HebDate value={date} onChange={setDate} />
        <label className={radio}><input type="checkbox" checked={eve} onChange={(e) => setEve(e.target.checked)} /> הלידה הייתה אחרי השקיעה</label>
      </form>
      <div role="status">
        {r && (
          <dl className="mt-10 grid gap-x-12 gap-y-6 sm:grid-cols-2" data-bm-result>
            <div><dt className="text-muted">נולד או נולדה</dt><dd className="font-serif text-2xl font-bold">{hebrewDate(r.birth)}</dd></div>
            <div><dt className="text-muted">יום {girl ? "בת" : "בר"} המצווה</dt><dd className="font-serif text-2xl font-bold">{hebrewDate(r.day)}</dd><dd>{greg(r.day)}. היום מתחיל בערב הקודם.</dd></div>
            <div><dt className="text-muted">השבת הקרובה ליום הזה</dt><dd className="font-serif text-2xl font-bold">{hebrewDate(r.shabbat)}</dd><dd>{greg(r.shabbat)}</dd></div>
            <div><dt className="text-muted">הקריאה בארץ ישראל</dt><dd className="font-serif text-2xl font-bold" data-bm-parasha>{pars.length ? `פרשת ${pars.map((p) => p.he).join("־")}` : "קריאת החג"}</dd></div>
          </dl>
        )}
      </div>
      {r && pars.map((p) => (
        <section key={p.id} className="mt-12 rounded-2xl border border-line bg-surface p-6 sm:p-8" aria-label={`פרשת ${p.he}`}>
          <h2 className="font-serif text-3xl font-bold">הפרשה שלי: {p.he}</h2>
          <blockquote className="text-source mt-4 text-2xl">{p.verse}</blockquote>
          <p className="mt-4 text-lg leading-relaxed"><b>רעיון לפתיחת הדרשה:</b> {p.ask}</p>
          <p className="mt-4 flex flex-wrap gap-x-8"><Link href={`/sifrei/${p.code}/${p.id}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">לימוד הפרשה</Link><Link href={`/alon?g=12-16&p=${p.id}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">עלון הפרשה לגיל 12 עד 16</Link></p>
        </section>
      ))}
      <section className="mt-14" aria-labelledby="bm-prep">
        <h2 id="bm-prep" className="font-serif text-3xl font-bold">ההכנות, צעד אחר צעד</h2>
        <ol className="mt-3">{PREP.filter((x) => !girl || !x[2]).map(([w, t]) => <li key={w + t} className="border-b border-line py-4 text-lg leading-relaxed"><b className="block font-serif text-xl">{w}</b>{t}</li>)}</ol>
        <p className="mt-5 text-muted">המנהגים שונים מקהילה לקהילה. את התאריך ואת סדר היום קובעים עם הרב.</p>
      </section>
    </>
  );
}
