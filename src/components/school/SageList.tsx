"use client";

import Link from "next/link";
import { useState } from "react";

export interface Sage { n: string; k: string; era: string; place: string; from: string; to: string; x: string; href: string; ref: string }
const bare = (s: string) => s.replace(/[״׳"'־]/g, "").replace(/\s+/g, " ").trim();

const LANDS: [string, string, RegExp][] = [
  ["israel", "ארץ ישראל", /ירושלים|סוכו|ארץ ישראל|יבנה|לוד|פקיעין|בני ברק|כפר עזיז|טבריה|אושא|הגליל|ציפורי|קיסריה|צפת/],
  ["babylon", "בבל", /בבל|סורא|נהרדעא|פומבדיתא|מחוזא|נרש|מתא מחסיא|בגדאד/],
  ["spain", "ספרד", /ספרד|קורדובה|גירונה|ברצלונה|טולדו|אליסנה/],
  ["africa", "צפון אפריקה ומצרים", /מרוקו|פאס|מצרים|פוסטאט/],
  ["ashkenaz", "צרפת, אשכנז ומזרח אירופה", /אשכנז|מגנצא|טרואה|צרפת|פושקירא|קרקוב|פראג|מז׳יבוז׳|וילנה|לאדי|ברסלב|פרשבורג|אירופה|ראדין/],
];

/** רשימת החכמים עם חיפוש וסינון לפי תקופה */
export default function SageList({ list, groups }: { list: Sage[]; groups: [string, string][] }) {
  const [q, setQ] = useState(""), [k, setK] = useState(""), [land, setLand] = useState("");
  const at = LANDS.find((l) => l[0] === land)?.[2];
  const w = bare(q), shown = list.filter((s) => (!k || s.k === k) && (!at || at.test(s.place)) && (!w || bare(`${s.n} ${s.place} ${s.from} ${s.to} ${s.x} ${s.era}`).includes(w)));
  return (
    <div data-sages>
      <div role="group" aria-label="לפי ארץ" className="no-print mt-8 grid grid-cols-2 gap-3 sm:grid-cols-5" data-lands>
        {LANDS.map(([id, he]) => (
          <button key={id} type="button" aria-pressed={land === id} onClick={() => setLand(land === id ? "" : id)} className="land-btn press">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/scenes/land-${id}.webp`} alt="" width={480} height={320} loading="lazy" />
            <span>{he}</span>
          </button>
        ))}
      </div>
      <div className="no-print mt-6 flex flex-wrap items-end gap-4">
        <label className="block text-lg">חיפוש חכם, עיר או תלמיד<input type="search" value={q} onChange={(e) => setQ(e.target.value)} className="mt-1 block min-h-12 w-72 max-w-full rounded-lg border border-line bg-surface px-3" /></label>
        <label className="block text-lg">תקופה<select value={k} onChange={(e) => setK(e.target.value)} className="mt-1 block min-h-12 rounded-lg border border-line bg-surface px-3"><option value="">כל התקופות</option>{groups.map(([id, t]) => <option key={id} value={id}>{t}</option>)}</select></label>
      </div>
      <p role="status" className="mt-3 text-muted">{shown.length ? `${shown.length} חכמים` : "לא נמצא חכם. נסו מילה אחרת."}</p>
      {groups.map(([id, t]) => {
        const l = shown.filter((s) => s.k === id);
        return l.length > 0 && (
          <section key={id} className="mt-10" aria-labelledby={`sg-${id}`}><h2 id={`sg-${id}`} className="font-serif text-3xl font-bold sm:text-4xl">{t}</h2>
            <ul>{l.map((s) => (
              <li key={s.n} className="break-inside-avoid border-b border-line py-5">
                <h3 className="font-serif text-2xl font-bold">{s.n}</h3>
                <p className="text-muted">{s.era} · {s.place}</p>
                <p className="mt-1 text-lg leading-relaxed">{s.x}</p>
                {s.from && <p className="mt-1">למד מ: {s.from}</p>}
                {s.to && <p>לימד את: {s.to}</p>}
                {s.href && <Link href={s.href} prefetch={false} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{s.ref}</Link>}
              </li>))}</ul></section>);
      })}
    </div>
  );
}
