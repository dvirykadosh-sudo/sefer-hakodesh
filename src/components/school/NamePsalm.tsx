"use client";

import Link from "next/link";
import { useState } from "react";
import PSALM from "@/data/ps119.json";
import PrintButton from "./PrintButton";

const AB = "אבגדהוזחטיכלמנסעפצקרשת";
const plain: Record<string, string> = { ך: "כ", ם: "מ", ן: "נ", ף: "פ", ץ: "צ" };
/** אותיות השם לפי הסדר; אותיות סופיות נקראות כרגילות */
const lettersOf = (s: string) => [...s].map((c) => plain[c] ?? c).filter((c) => AB.includes(c)).slice(0, 40);
const FIXED = { heal: [["כ׳", 20], ["ל׳", 30], ["קכ״א", 121], ["ק״ל", 130], ["קמ״ב", 142]], soul: [["ל״ג", 33], ["ט״ז", 16], ["י״ז", 17], ["ע״ב", 72], ["צ״א", 91], ["ק״ד", 104], ["ק״ל", 130]] } as const;

export default function NamePsalm() {
  const [name, setName] = useState("");
  const [soul, setSoul] = useState(false);
  const own = lettersOf(name), letters = own.length && soul ? [...own, ..."נשמה"] : own;
  const radio = "inline-flex min-h-12 cursor-pointer items-center gap-2";
  return (
    <>
      <form className="no-print mt-8 space-y-4" onSubmit={(e) => e.preventDefault()}>
        <fieldset className="flex flex-wrap gap-6"><legend className="sr-only">למה אומרים</legend>
          <label className={radio}><input type="radio" name="why" checked={!soul} onChange={() => setSoul(false)} /> לרפואה</label>
          <label className={radio}><input type="radio" name="why" checked={soul} onChange={() => setSoul(true)} /> לעילוי נשמה</label>
        </fieldset>
        <label className="block">השם בעברית<input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="off" className="mt-1 block min-h-12 w-full max-w-md rounded-lg border border-line bg-bg px-3 text-xl" data-name /></label>
      </form>
      <section className="no-print mt-8" aria-labelledby="n-f"><h2 id="n-f" className="font-serif text-2xl font-bold">מזמורים שנוהגים לומר</h2>
        <ul className="mt-1 flex flex-wrap gap-x-7">{FIXED[soul ? "soul" : "heal"].map(([h, n]) => <li key={n}><Link href={`/study/Psalms.${n}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">מזמור {h}</Link></li>)}{soul && <li><Link href="/study/Mishnah_Mikvaot.7" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">משניות מקוואות פרק ז׳</Link></li>}</ul></section>
      {letters.length > 0 && <>
        <div className="no-print mt-8"><PrintButton label="הדפסת הפסוקים" /></div>
        <div className="mt-8" data-psalm>
          <p className="font-serif text-2xl font-bold">{soul ? "לעילוי נשמת" : "לרפואת"} {name.trim()}</p>
          {letters.map((c, i) => { const a = AB.indexOf(c) * 8; return <section key={i} className="mt-8" aria-label={`אות ${c}`}>{i === own.length && <p className="mb-4 text-lg text-muted">אותיות המילה נשמה</p>}<h2 className="font-serif text-4xl font-bold text-accent">{c}</h2><div className="text-source mt-2 text-2xl">{PSALM.slice(a, a + 8).map((v) => <p key={v}>{v}</p>)}</div></section>; })}
          <p className="mt-8 text-sm text-muted">יש בדף שמות קדושים, נא לשמור על קדושתו.</p>
        </div>
      </>}
    </>
  );
}
