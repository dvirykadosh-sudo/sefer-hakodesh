"use client";

import Link from "next/link";
import { useState } from "react";
import PickQuiz from "./PickQuiz";
import PrintButton from "./PrintButton";

export default function PupilWords({ list }: { list: { w: string; x: string; v: string; u: string; r: string }[] }) {
  const [q, setQ] = useState(""), [card, setCard] = useState(-1), [show, setShow] = useState(false);
  const hits = list.filter((x) => `${x.w} ${x.x}`.includes(q.trim())), c = list[card];
  const btn = "press inline-flex min-h-12 items-center rounded-lg border border-line px-6 font-semibold hover:border-accent";
  const next = () => { setShow(false); setCard((card + 1) % list.length); };
  return (
    <>
      <div className="no-print mt-6 flex flex-wrap items-end gap-3"><label>חיפוש<input type="search" value={q} onChange={(e) => setQ(e.target.value)} className="mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3 text-lg" data-wq /></label><button type="button" className={btn} aria-pressed={card >= 0} onClick={() => { setShow(false); setCard(card < 0 ? 0 : -1); }}>{card < 0 ? "כרטיסיות" : "חזרה לרשימה"}</button><PrintButton label="הדפסת הרשימה" /></div>
      {c ? <section className="mt-8 rounded-2xl border border-line bg-surface p-8 text-center" aria-live="polite" data-card><p className="text-muted">{card + 1} מתוך {list.length}</p><h2 className="mt-3 font-serif text-6xl font-bold">{c.w}</h2>{show ? <><p className="mt-5 text-2xl">{c.x}</p><p className="text-source mt-4 text-2xl">{c.v}</p><p className="text-muted">{c.r}</p></> : <p className="mt-5 text-lg text-muted">מה פירוש המילה?</p>}<p className="mt-6 flex flex-wrap justify-center gap-3">{!show && <button type="button" className={btn} onClick={() => setShow(true)}>הצגת התשובה</button>}<button type="button" className={btn} onClick={next}>המילה הבאה</button></p></section>
        : <><p role="status" className="no-print mt-4 text-muted">{hits.length} מילים</p><ul data-words>{hits.map((x) => <li key={x.w} className="break-inside-avoid border-b border-line py-5"><h2 className="font-serif text-3xl font-bold">{x.w}</h2><p className="mt-1 text-lg">{x.x}</p><p className="text-source mt-1 text-xl">{x.v}</p><Link href={x.u} prefetch={false} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{x.r}</Link></li>)}</ul></>}
      <PickQuiz title="בוחן מילים" ask="איזו מילה מתאימה להסבר?" pairs={list.map((x) => ({ q: x.x, a: x.w }))} count={10} />
    </>
  );
}
