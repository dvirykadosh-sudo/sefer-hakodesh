"use client";

import Link from "next/link";
import { useState } from "react";
import PrintButton from "./PrintButton";

interface Props { id: string; t: string; refHe: string; tale: string; g: string; gr: string; learn: string; hal: string; q: string[]; verses: string[] }
/** דקות לכל שלב: פתיחה, קריאה, גמרא, פעילות, הלכה וסיכום */
const TIMES: Record<number, number[]> = { 30: [4, 8, 7, 7, 4], 45: [5, 12, 10, 12, 6], 90: [10, 20, 20, 28, 12] };

export default function LessonPlan({ id, t, refHe, tale, g, gr, learn, hal, q, verses }: Props) {
  const [len, setLen] = useState(45);
  const m = TIMES[len];
  const edit = { contentEditable: true, suppressContentEditableWarning: true, role: "textbox", "aria-multiline": true } as const;
  const steps: [string, React.ReactNode][] = [
    ["פתיחה", <p key="a">כותבים על הלוח ושואלים: {q[0]} אוספים שלוש תשובות, ועדיין לא מכריעים.</p>],
    ["קוראים את הפסוקים", <div key="b"><p>{tale}</p>{verses.map((v) => <p key={v} className="ws-verse">{v}</p>)}<p>אחרי הקריאה כל תלמיד מספר במשפט אחד מה קרה.</p></div>],
    ["מה למדו חז״ל", <div key="c"><p className="ws-verse">{g}</p><p><small>{gr}</small></p><p>{learn}</p></div>],
    ["עבודה בקבוצות", <p key="d">מחלקים לקבוצות של ארבעה. כל קבוצה עונה בכתב: {q[1] ?? "מה הייתם עושים במקום הדמויות בסיפור, ולמה?"} נציג מכל קבוצה מציג את התשובה, וקבוצה אחרת שואלת עליה שאלה.</p>],
    ["ההלכה והסיכום", <div key="e"><p><b>{hal}</b></p><p>חוזרים לשאלת הפתיחה ובודקים אם מישהו שינה את דעתו. הדברים מובאים ללימוד, ובמעשה שואלים רב.</p></div>],
  ];
  return (
    <>
      <div className="no-print mt-8 flex flex-wrap items-center gap-3">
        <div role="group" aria-label="אורך השיעור" className="flex flex-wrap gap-2">
          {[30, 45, 90].map((n) => <button key={n} type="button" aria-pressed={n === len} onClick={() => setLen(n)} data-len={n} className={`press min-h-12 rounded-lg border px-5 font-semibold ${n === len ? "border-accent bg-accent text-bg" : "border-line hover:border-accent"}`}>{n} דקות</button>)}
        </div>
        <PrintButton label="הדפסת המערך" />
        <Link href={`/stories/${id}/slides`} className="press inline-flex min-h-12 items-center rounded-lg border border-line px-6 font-semibold hover:border-accent">מצגת לשיעור</Link>
      </div>
      <article className="ws" data-lesson>
        <div className="ws-head"><h2>{t}</h2><p>{refHe}</p></div>
        <section><h3>מטרות השיעור</h3><div {...edit} aria-label="מטרות השיעור"><ul className="ws-plain"><li>התלמידים יספרו את הסיפור לפי הפסוקים.</li><li>התלמידים יסבירו איך למדו ממנו את ההלכה.</li><li>התלמידים ינסחו דעה וינמקו אותה מן הטקסט.</li></ul></div></section>
        {steps.map(([h, body], i) => <section key={h}><h3>{h} <small data-min={m[i]}>({m[i]} דקות)</small></h3><div {...edit} aria-label={h}>{body}</div></section>)}
        <section><h3>שיעורי בית</h3><div {...edit} aria-label="שיעורי בית"><p>מספרים את הסיפור בבית, שואלים מבוגר אחד את שאלת הפתיחה, וכותבים שלוש שורות על התשובה שלו.</p></div></section>
      </article>
    </>
  );
}
