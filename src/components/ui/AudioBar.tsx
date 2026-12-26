"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "./Icon";
import { clearQueue, drop, goTrack, listenRate, pause, queueStore, resume, setRate, step, useNow } from "@/lib/listen";

/** נגן ההאזנה בתחתית המסך. מופיע רק כשמשהו מתנגן או עצר באמצע */
export default function AudioBar() {
  const now = useNow(), q = queueStore.use(), rate = listenRate.use(), [seen, setSeen] = useState(false), [open, setOpen] = useState(false), t = q[now.i];
  useEffect(() => { if (now.on) setSeen(true); }, [now.on]);
  const show = seen && !!t;
  useEffect(() => { document.documentElement.toggleAttribute("data-audio", show); }, [show]);
  if (!show) return null;
  const close = () => { pause(); setSeen(false); setOpen(false); };
  return (
    <section className="aub no-print" aria-label="נגן האזנה" data-audio-bar>
      {open && <div className="aub-q"><div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold">תור ההאזנה</h2><button type="button" className="btn btn-3" onClick={() => { clearQueue(); close(); }}>לרוקן</button></div>
        <ol>{q.map((x, i) => <li key={x.h} aria-current={i === now.i || undefined}><button type="button" onClick={() => goTrack(i)}>{x.t}</button><button type="button" aria-label={`הסרת ${x.t} מהתור`} onClick={() => drop(i)}><Icon name="close" /></button></li>)}</ol>
        <label className="mt-2 flex items-center gap-3">מהירות <input type="range" min={0.5} max={1.5} step={0.1} value={rate} onChange={(e) => setRate(+e.target.value)} className="flex-1" /><span className="w-10">{rate.toFixed(1)}</span></label></div>}
      <div className="aub-row">
        <button type="button" onClick={() => (now.on ? pause() : resume())} aria-label={now.on ? "השהיה" : "המשך"} className="aub-main"><Icon name={now.on ? "stop" : "sound"} /></button>
        <button type="button" onClick={() => step(-1)} aria-label="לפסקה הקודמת"><span aria-hidden="true">›</span></button>
        <button type="button" onClick={() => step(1)} aria-label="לפסקה הבאה"><span aria-hidden="true">‹</span></button>
        <span className="aub-wave" data-on={now.on || undefined} aria-hidden="true">{[0, 1, 2, 3, 4, 5, 6].map((i) => <i key={i} style={{ animationDelay: `${(i * 37) % 60 * -10}ms` }} />)}</span>
        <Link href={t.h} className="aub-t">{t.t}<small>{now.msg || `${now.p + 1} מתוך ${t.parts.length}`}</small></Link>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="aub-list">תור <b>{q.length}</b></button>
        <button type="button" onClick={close} aria-label="סגירת הנגן"><Icon name="close" /></button>
      </div>
      <progress max={t.parts.length} value={now.p + 1} aria-label="התקדמות בהאזנה" />
    </section>
  );
}
