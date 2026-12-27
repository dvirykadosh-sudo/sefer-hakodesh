"use client";

import HebDate from "@/components/kit/HebDate";
import Link from "next/link";
import { useState } from "react";
import { useEarlyInput } from "@/lib/early-input";
import DATA from "@/data/remembrance.json";
import { hebrewDate, parseIso } from "@/lib/halacha-days";
import { softName } from "@/lib/puzzles";
import { yahrzeits } from "@/lib/yahrzeit";
import PrintButton from "./PrintButton";

const F = "mt-1 block min-h-12 w-full max-w-md rounded-lg border border-line bg-surface px-3 text-xl";
const H = "font-serif text-3xl font-bold", A = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
const U = "py-2 text-accent underline underline-offset-4";
const day = (iso: string) => new Intl.DateTimeFormat("he-IL", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

/** נוסחי אזכרה ותפילה לחולה עם השם. הכול מחושב במכשיר ואינו נשמר */
export default function Remembrance({ today }: { today: string }) {
  const [heal, setHeal] = useState(false), [w, setW] = useState(false), [name, setName] = useState(""), [giver, setGiver] = useState(""), [died, setDied] = useState(""), [eve, setEve] = useState(false);
  const early = useEarlyInput(setDied);
  const i = w ? 1 : 0, y = /^(1[89]|20)\d\d-\d\d-\d\d$/.test(died) && died <= today ? yahrzeits(died, eve, today) : null;
  const fill = (s: string) => softName(s).replace(/\(פב"פ\)/g, name.trim() || "(שם ושם ההורה)").replace(/\((שפב"פ|שפלוני)\)/g, giver.trim() ? `ש${giver.trim()}` : "(שם הנותן)");
  const T = ({ t, x, src }: { t: string; x: string | string[]; src: string }) => <section className="mt-10 break-inside-avoid" aria-label={t}><h2 className={H}>{t}</h2>{[x].flat().map((s, k) => <p key={k} className="text-source mt-3 text-2xl leading-loose">{fill(s)}</p>)}<p className="mt-2 text-sm text-muted">{src}</p></section>;
  const radio = "inline-flex min-h-12 cursor-pointer items-center gap-2 text-lg";
  return (
    <div data-remember>
      <form className="no-print mt-8 space-y-4" onSubmit={(e) => e.preventDefault()}>
        <fieldset className="flex flex-wrap gap-6"><legend className="sr-only">סוג התפילה</legend><label className={radio}><input type="radio" name="kind" checked={!heal} onChange={() => setHeal(false)} /> אזכרה</label><label className={radio}><input type="radio" name="kind" checked={heal} onChange={() => setHeal(true)} /> תפילה לחולה</label></fieldset>
        <fieldset className="flex flex-wrap gap-6"><legend className="sr-only">זכר או נקבה</legend><label className={radio}><input type="radio" name="sex" checked={!w} onChange={() => setW(false)} /> לאיש</label><label className={radio}><input type="radio" name="sex" checked={w} onChange={() => setW(true)} /> לאישה</label></fieldset>
        <label className="block text-lg">{heal ? "שם החולה ושם האם" : "שם הנפטר ושם ההורה"}<input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="off" className={F} data-name /></label>
        <label className="block text-lg">שם מי שנותן צדקה<input value={giver} onChange={(e) => setGiver(e.target.value)} maxLength={40} autoComplete="off" className={F} /></label>
        {!heal && <><label className="block text-lg">תאריך הפטירה הלועזי<input ref={early} type="date" value={died} max={today} onChange={(e) => setDied(e.target.value)} className={F} data-died /></label><HebDate value={died} max={today} onChange={setDied} /><label className={radio}><input type="checkbox" className="h-5 w-5" checked={eve} onChange={(e) => setEve(e.target.checked)} /> הפטירה הייתה אחרי השקיעה</label></>}
      </form>
      {!heal && y && <section className="mt-8" aria-labelledby="r-y" data-yahrzeit><h2 id="r-y" className={H}>ימי הזיכרון הבאים</h2><ul className="mt-2 text-lg">{y.days.map((d) => <li key={d} className="border-b border-line py-2"><b>{hebrewDate(parseIso(d)!)}</b>, {day(d)}</li>)}</ul><p className="mt-2 text-muted">היום מתחיל בערב שלפני התאריך.{y.ask && " בתאריך הזה, באדר או בל׳ בחודש, המנהגים שונים. שאלו רב."}</p></section>}
      {heal ? <>
        <T t="מי שברך לחולה" x={DATA.sick[i]} src="מתוך סידור נוסח ספרד, תורת אמת. בשבת וביום טוב מוסיפים את המילים שבסוגריים." />
        <section className="mt-10"><h2 className={H}>מה עוד אומרים</h2><ul className="mt-2 text-lg"><li><Link href="/tehillim" className={A}>פרקי תהילים לפי אותיות השם</Link></li><li><Link href="/study/Psalms.20" className={A}>תהילים, מזמור כ׳</Link></li><li>בתפילת העמידה אפשר להוסיף את שם החולה בברכת רפאנו.</li></ul></section>
      </> : <>
        <section className="mt-10"><h2 className={H}>סדר האזכרה</h2><ol className="mt-2 list-inside list-decimal space-y-3 text-lg"><li>מדליקים נר נשמה בערב.</li><li>אומרים <Link href="/tehillim" className={U}>תהילים: מזמורים קבועים, ואחר כך לפי אותיות השם</Link>.</li><li>לומדים משנה. נוהגים ללמוד <Link href="/study/Mishnah_Mikvaot.7" className={U}>מקוואות, פרק ז׳</Link>.</li><li>אומרים קדיש. צריך מניין.</li><li>אומרים השכבה, או אל מלא רחמים לפי המנהג.</li><li>נותנים צדקה ומספרים על מעשיו הטובים של הנפטר.</li></ol><p className="mt-3 text-muted">יש ימים שבהם לא אומרים השכבה או אל מלא רחמים. נוהגים לפי הרב והקהילה.</p></section>
        <T t="קדיש על ישראל" x={DATA.kaddish} src="נוסח עדות המזרח. בקהילות אחרות הנוסח שונה במקצת. אומרים רק במניין." />
        <T t="השכבה" x={DATA.hashkava[i]} src="נוסח עדות המזרח." />
        <T t="אל מלא רחמים" x={DATA.male[i]} src="מתוך סידור נוסח ספרד, תורת אמת." />
      </>}
      <div className="no-print mt-10"><PrintButton label="הדפסה" /></div>
      <p className="mt-6 text-sm text-muted">יש בדף דברי תפילה, נא לשמור על קדושתו.</p>
    </div>
  );
}
