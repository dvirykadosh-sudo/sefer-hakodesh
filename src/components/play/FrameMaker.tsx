"use client";
import { useState } from "react";
import EcoPrint from "@/components/ui/EcoPrint";
import { FRAMES } from "@/data/frames";
export default function FrameMaker({ verses }: { verses: { he: string; t: string }[] }) {
  const [f, setF] = useState(0), [t, setT] = useState(verses[0].t), [s, setS] = useState(verses[0].he);
  const box = "mt-1 block w-full rounded-lg border border-line bg-bg px-3 py-2 text-lg";
  return <div className="mt-8 grid gap-10 lg:grid-cols-[20rem_1fr]" data-frames>
    <div className="no-print space-y-5"><fieldset><legend className="font-semibold">מסגרת</legend><div className="mt-2 grid grid-cols-2 gap-2">{FRAMES.map((x, i) => <button key={x.id} type="button" aria-pressed={i === f} onClick={() => setF(i)} className={`press min-h-16 rounded-lg px-1 ${i === f ? "ring-2 ring-accent" : ""}`}><span className="frm frm-s" style={{ borderImageSource: x.src }}>{x.t}</span></button>)}</div></fieldset>
      <label className="block font-semibold">פסוק מוכן<select className={box} onChange={(e) => { const v = verses[Number(e.target.value)]; setT(v.t); setS(v.he); }}>{verses.map((v, i) => <option key={v.he} value={i}>{v.he}</option>)}</select></label>
      <label className="block font-semibold">או כותבים לבד<textarea className={box} rows={4} maxLength={400} value={t} onChange={(e) => setT(e.target.value)} /></label>
      <label className="block font-semibold">שורה למטה<input className={box} maxLength={60} value={s} onChange={(e) => setS(e.target.value)} /></label><EcoPrint label="הדפסת הדף" /></div>
    <div className="frm frm-p" style={{ borderImageSource: FRAMES[f].src }}><p style={{ fontSize: t.length > 220 ? "1.5rem" : t.length > 110 ? "2rem" : "2.6rem" }}>{t}</p><small>{s}</small></div>
  </div>;
}
