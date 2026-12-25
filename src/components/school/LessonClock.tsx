"use client";

import { useEffect, useState } from "react";
import { createLocalStore } from "@/lib/local-store";

interface Stage { t: string; m: number }
const DEF: Stage[] = [{ t: "פתיחה ושאלה", m: 5 }, { t: "קריאת המקור", m: 10 }, { t: "לימוד בזוגות", m: 15 }, { t: "דיון", m: 10 }, { t: "סיכום", m: 5 }];
const store = createLocalStore<Stage[]>("sefer:lesson-stages", DEF, (r) => { const l = Array.isArray(r) ? r.filter((x): x is Stage => !!x && typeof x.t === "string" && Number.isFinite(x.m) && x.m > 0 && x.m <= 120).slice(0, 10) : []; return l.length ? l : DEF; });
/** שלבי השיעור על פס אחד, והשלב שנמצאים בו עכשיו */
export default function LessonClock() {
  const l = store.use(), [start, setStart] = useState(0), [now, setNow] = useState(0), total = l.reduce((n, x) => n + x.m, 0) * 60;
  useEffect(() => { if (!start) return; const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t); }, [start]);
  const gone = start ? Math.max(0, Math.floor((now - start) / 1000)) : 0, over = start > 0 && gone >= total;
  let i = 0, acc = 0; while (i < l.length - 1 && gone >= acc + l[i].m * 60) acc += l[i++].m * 60;
  const left = Math.max(0, acc + l[i].m * 60 - gone), B = "press min-h-12 rounded-lg border border-line bg-surface px-5 text-lg hover:border-accent disabled:opacity-50", set = (k: number, p: Partial<Stage>) => store.set(l.map((x, j) => (j === k ? { ...x, ...p } : x)));
  return (
    <section aria-labelledby="ct-stages" data-lesson-clock={start ? i : "off"}><h2 id="ct-stages" className="font-serif text-4xl font-bold">שלבי השיעור</h2>
      <div className="ls-bar mt-4" aria-hidden>{l.map((x, k) => <span key={k} style={{ flexGrow: x.m }} data-now={(start > 0 && !over && k === i) || undefined} data-done={(start > 0 && (over || k < i)) || undefined}>{x.t}</span>)}{start > 0 && <i style={{ insetInlineStart: `${Math.min(100, (gone / total) * 100)}%` }} />}</div>
      {start > 0 ? <div className="mt-5"><p role="status" className="font-serif text-5xl font-bold sm:text-7xl">{over ? "השיעור הסתיים" : l[i].t}</p>{!over && <p className="mt-2 text-2xl"><span role="timer" className="tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span>{l[i + 1] && `, ואחר כך ${l[i + 1].t}`}</p>}
        <div className="mt-4 flex flex-wrap gap-3">{!over && i < l.length - 1 && <button type="button" className={B} onClick={() => { setStart((s) => s - left * 1000); setNow(Date.now()); }}>לשלב הבא</button>}<button type="button" className={B} onClick={() => setStart(0)}>עצירה</button></div></div>
        : <><ol className="mt-5 space-y-2">{l.map((x, k) => <li key={k} className="flex flex-wrap items-center gap-2"><input aria-label={`שם שלב ${k + 1}`} value={x.t} maxLength={30} onChange={(e) => set(k, { t: e.target.value })} className="min-h-12 min-w-0 grow rounded-lg border border-line bg-surface px-3 text-lg sm:max-w-sm" /><label className="flex items-center gap-2 text-lg"><input type="number" min={1} max={120} aria-label={`דקות לשלב ${k + 1}`} value={x.m} onChange={(e) => { const n = Math.round(Number(e.target.value)); if (n > 0 && n <= 120) set(k, { m: n }); }} className="min-h-12 w-20 rounded-lg border border-line bg-surface px-3 text-lg" />דקות</label>{l.length > 1 && <button type="button" className="min-h-11 px-2 text-accent underline underline-offset-4" aria-label={`הסרה: ${x.t}`} onClick={() => store.set(l.filter((_, j) => j !== k))}>הסרה</button>}</li>)}</ol>
          <div className="mt-4 flex flex-wrap gap-3"><button type="button" className="press min-h-12 rounded-lg bg-accent px-8 text-lg font-bold text-bg" onClick={() => { const t = Date.now(); setNow(t); setStart(t); }}>מתחילים, {total / 60} דקות</button><button type="button" className={B} disabled={l.length >= 10} onClick={() => store.set([...l, { t: "שלב נוסף", m: 5 }])}>עוד שלב</button></div></>}
    </section>
  );
}
