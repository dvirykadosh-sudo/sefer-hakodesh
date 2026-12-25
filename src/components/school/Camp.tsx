"use client";

import Link from "next/link";
import { useState } from "react";
import type { Passage } from "@/lib/tanakh-sets";

/** במדבר ב׳ ו-ג׳: [שבט, מניין] */
const SIDE: Record<string, { dir: string; order: string; t: [string, number][]; levi: string; lk: string; job: string }> = {
  e: { dir: "מזרח", order: "ראשונים", t: [["יהודה", 74600], ["יששכר", 54400], ["זבולון", 57400]], levi: "משה, אהרן ובניו", lk: "le", job: "שמירת המקדש" },
  s: { dir: "דרום", order: "שניים", t: [["ראובן", 46500], ["שמעון", 59300], ["גד", 45650]], levi: "בני קהת", lk: "ls", job: "הארון, השולחן, המנורה והמזבחות" },
  w: { dir: "מערב", order: "שלישיים", t: [["אפרים", 40500], ["מנשה", 32200], ["בנימין", 35400]], levi: "בני גרשון", lk: "lw", job: "היריעות, המכסה והמסכים" },
  n: { dir: "צפון", order: "אחרונים", t: [["דן", 62700], ["אשר", 41500], ["נפתלי", 53400]], levi: "בני מררי", lk: "ln", job: "הקרשים, הבריחים, העמודים והאדנים" },
};
const num = (n: number) => n.toLocaleString("he-IL");
export const campTotal = Object.values(SIDE).flatMap((s) => s.t).reduce((n, x) => n + x[1], 0);
export default function Camp({ text }: { text: Record<string, Passage | null> }) {
  const [k, setK] = useState("e"), s = SIDE[k], P = ({ p }: { p: Passage | null }) => p && <><p className="mt-3 font-serif text-xl leading-loose">{p.verses.map((v) => v.t).join(" ")}</p><Link href={`/study/${p.ref}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{p.he}</Link></>;
  return (
    <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.25fr_1fr]" data-camp={k}>
      <div className="camp" role="group" aria-label="תרשים המחנה, המזרח למעלה">
        {Object.entries(SIDE).map(([id, x]) => <button key={id} type="button" className={`camp-d camp-${id}`} aria-pressed={k === id} onClick={() => setK(id)}><small>{x.dir}</small><b>דגל {id === "e" ? "יהודה" : x.t[0][0]}</b><span>{x.t.slice(1).map((t) => t[0]).join(", ")}</span></button>)}
        {Object.entries(SIDE).map(([id, x]) => <span key={id} className={`camp-l camp-l${id}`}>{x.levi}</span>)}
        <div className="camp-m"><b>המשכן</b></div>
      </div>
      <section aria-live="polite">
        <p className="text-lg text-muted">רוח {s.dir}, נוסעים {s.order}</p>
        <h2 className="font-serif text-4xl font-bold">דגל מחנה {s.t[0][0]}</h2>
        <dl className="mt-4 divide-y divide-line">{s.t.map(([t, n]) => <div key={t} className="flex items-baseline justify-between py-3"><dt className="font-serif text-2xl font-bold">{t}</dt><dd className="text-xl tabular-nums">{num(n)}</dd></div>)}<div className="flex items-baseline justify-between py-3 text-lg"><dt>יחד</dt><dd className="font-bold tabular-nums">{num(s.t.reduce((a, b) => a + b[1], 0))}</dd></div></dl>
        <p className="mt-4 text-lg"><b>קרוב למשכן: {s.levi}.</b> {k === "e" ? "תפקידם" : "נשאו את"}{k === "e" ? ": " : " "}{s.job}.</p>
        <details className="mt-4"><summary className="min-h-11 cursor-pointer py-2 text-lg text-accent">הפסוקים</summary><P p={text[k]} /><P p={text[s.lk]} /></details>
        <p className="mt-6 text-lg">כל המחנה: <b>{num(campTotal)}</b> יוצאי צבא, בלי הלוויים. מחנה הלוויים נסע באמצע, אחרי שני הדגלים הראשונים.</p>
      </section>
    </div>
  );
}
