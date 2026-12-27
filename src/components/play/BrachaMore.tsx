"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { FOODS, KINDS } from "@/data/brachot";
import { itemArt } from "@/data/item-art";
const RANK = ["M", "Z", "G", "S", "E", "A", "H"];
/** מיני הפסוק לפי סמיכותם ל״ארץ״ בדברים ח, ח: חיטה, שעורה, גפן, תאנה, רימון, ואחרי הארץ השנייה זית ותמר */
const SPECIES = ["זיתים", "תמר", "ענבים", "צימוקים", "תאנה", "רימון"];
export const rank = (x: { k: string; t: string }) => RANK.indexOf(x.k) * 10 + (x.k === "S" ? Math.max(0, SPECIES.indexOf(x.t)) : 0);
const BTN = "press min-h-11 rounded-lg border border-line bg-surface px-4 text-lg hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-bg";
const POOL = FOODS.filter((x) => x.k !== "Q" && x.k !== "R" && x.k !== "M");
export function PlateOrder() {
  const [on, setOn] = useState<string[]>(["רימון", "עוגה", "תפוח", "בננה", "מים"]), [q, setQ] = useState("");
  const l = POOL.filter((x) => on.includes(x.t)).sort((a, b) => rank(a) - rank(b)), done = new Set<string>();
  const show = q.trim() ? POOL.filter((x) => x.t.includes(q.trim())) : POOL.filter((x) => itemArt(x.t)).slice(0, 90);
  return <div className="mt-8 grid gap-12 lg:grid-cols-2">
    <section aria-live="polite"><h2 className="font-serif text-3xl font-bold">הסדר</h2><ol className="mt-3" data-order>{l.map((x) => { const b = KINDS[x.k].t, again = done.has(b); done.add(b); return <li key={x.t} className="flex items-center gap-5 border-b border-line py-4">{itemArt(x.t) && <img src={itemArt(x.t)!} alt="" width={64} height={64} className="size-16 object-contain" />}<span className="font-serif text-2xl font-bold">{x.t}</span><span className="ms-auto text-end text-lg">{again ? <span className="text-muted">כבר נפטר בברכת {b}</span> : b}</span></li>; })}</ol>{!l.length && <p className="mt-3 text-lg text-muted">בחרו מה יש בצלחת.</p>}</section>
    <section><label className="block text-lg">מה יש בצלחת?<input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="חיפוש מאכל" className="mt-1 block min-h-12 w-full rounded-lg border border-line bg-surface px-3" /></label><div className="mt-4 flex flex-wrap gap-2">{show.map((x) => <button key={x.t} type="button" className={BTN} aria-pressed={on.includes(x.t)} onClick={() => setOn(on.includes(x.t) ? on.filter((t) => t !== x.t) : [...on, x.t])}>{x.t}</button>)}</div></section>
  </div>;
}
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const OPTS = ["המוציא", "מזונות", "הגפן", "העץ", "האדמה", "שהכול"];
export function BrachaGame() {
  const [cur, setCur] = useState(FOODS.find((x) => x.t === "רימון")!), [said, setSaid] = useState<string | null>(null), [s, setS] = useState([0, 0]), ok = said === KINDS[cur.k].t;
  const answer = (o: string) => { if (said) return; setSaid(o); setS([s[0] + (o === KINDS[cur.k].t ? 1 : 0), s[1] + 1]); };
  const next = () => { setCur(pick([...POOL, ...FOODS.filter((x) => x.k === "M")].filter((x) => x.t !== cur.t))); setSaid(null); };
  return <div className="mt-8 max-w-2xl" data-bgame>
    <div className="flex min-h-56 items-center gap-6 rounded-2xl border border-line bg-surface p-6 sm:p-9">{itemArt(cur.t) && <img src={itemArt(cur.t)!} alt="" width={160} height={160} className="size-28 object-contain sm:size-40" />}<div><p className="text-lg text-muted">מה מברכים על</p><h2 className="font-serif text-5xl font-bold sm:text-6xl">{cur.t}?</h2></div></div>
    <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">{OPTS.map((o) => <button key={o} type="button" onClick={() => answer(o)} className={`press min-h-14 rounded-lg border text-xl font-bold ${said && o === KINDS[cur.k].t ? "border-accent bg-accent text-bg" : said === o ? "border-line bg-surface line-through opacity-70" : "border-line bg-surface hover:border-accent"}`}>{o}</button>)}</div>
    <div role="status" className="mt-5 min-h-24 text-xl">{said && <><p className="font-bold">{ok ? "נכון!" : `לא הפעם. מברכים ${KINDS[cur.k].t}.`}</p><p className="mt-1 font-serif text-2xl">{KINDS[cur.k].full}</p></>}</div>
    <div className="flex items-center gap-6">{said && <button type="button" onClick={next} className="press min-h-12 rounded-lg bg-accent px-7 text-lg font-bold text-bg">המאכל הבא</button>}<p className="text-lg text-muted">{s[1] ? `${s[0]} נכונות מתוך ${s[1]}` : ""}</p></div>
  </div>;
}
