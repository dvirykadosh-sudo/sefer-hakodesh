"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import { add, listenRate, partsIn, pause, play, queueStore, resume, setRate, sleepIn, useNow } from "@/lib/listen";
import { toast } from "@/lib/toast";

const wipe = () => { document.querySelectorAll("[data-heard]").forEach((e) => e.removeAttribute("data-heard")); (globalThis as { CSS?: { highlights?: Map<string, unknown> } }).CSS?.highlights?.delete("spoken"); };

/** האזנה לאזור בדף, דרך הנגן של האתר. הפסקה והמילה שנקראות עכשיו מודגשות */
export default function Listen({ target, compact }: { target: string; compact?: boolean }) {
  const path = usePathname(), now = useNow(), q = queueStore.use(), speed = listenRate.use(), [timer, setTimer] = useState(0);
  const mine = q[now.i]?.h === path, on = mine && now.on;
  const track = () => ({ t: document.querySelector("h1")?.textContent?.trim() || document.title, h: path, sel: target, parts: partsIn(target).map((e) => e.textContent!.replace(/\s+/g, " ").trim()) });
  useEffect(() => {
    wipe(); if (!on) return;
    const el = partsIn(target)[now.p]; if (!el) return;
    el.setAttribute("data-heard", "");
    const r = el.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 110) el.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    return wipe;
  }, [on, now.p, target]);
  useEffect(() => {
    const reg = (globalThis as { CSS?: { highlights?: Map<string, unknown> } }).CSS?.highlights, H = (globalThis as { Highlight?: new (...r: Range[]) => unknown }).Highlight;
    if (!on || now.w < 0 || !reg || !H) return;
    const el = partsIn(target)[now.p]; if (!el) return;
    // מקום בטקסט שרווחיו אוחדו -> צומת ומקום בדף
    const want = el.textContent!.replace(/\s+/g, " ").trim().slice(0, now.w).split(" ").length - 1, walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let k = -1, inWord = false, a: [Node, number] | null = null, z: [Node, number] | null = null;
    for (let n = walk.nextNode(); n && !(a && !inWord); n = walk.nextNode()) { const t = n.textContent ?? ""; for (let i = 0; i < t.length; i++) { const sp = /\s/.test(t[i]); if (sp) { if (a) { inWord = false; break; } inWord = false; } else { if (!inWord) { inWord = true; k++; if (k === want) a = [n, i]; } if (a) z = [n, i + 1]; } } }
    if (!a || !z) return;
    const r = new Range(); r.setStart(...a); r.setEnd(...z); reg.set("spoken", new H(r));
  }, [on, now.w, now.p, target]);
  const btn = "press inline-flex min-h-12 items-center gap-2 rounded-lg border border-line px-5 font-semibold hover:border-accent";
  return (
    <div className="no-print mt-5 flex flex-wrap items-center gap-3" data-listen>
      <button type="button" onClick={() => (on ? pause() : mine && now.p ? resume() : play(track()))} aria-pressed={on} className={btn}><Icon name={on ? "stop" : "sound"} /> {on ? "עצירה" : mine && now.p ? "המשך האזנה" : "האזנה"}</button>
      {mine && !on && now.p > 0 && <button type="button" onClick={() => play(track())} className={btn}>מההתחלה</button>}
      {!mine && <button type="button" onClick={() => toast(add(track()) ? "נוסף לתור ההאזנה" : "כבר נמצא בתור")} className={btn}>לתור ההאזנה</button>}
      {!compact && <><label className="inline-flex items-center gap-2">מהירות<select value={speed} onChange={(e) => setRate(Number(e.target.value))} className="min-h-12 rounded-lg border border-line bg-bg px-3">{![0.5, 0.7, 0.9, 1.2].includes(speed) && <option value={speed}>שלכם</option>}<option value={0.5}>איטית מאוד</option><option value={0.7}>איטית</option><option value={0.9}>רגילה</option><option value={1.2}>מהירה</option></select></label>
      <label className="inline-flex items-center gap-2">כיבוי<select value={timer} onChange={(e) => { setTimer(+e.target.value); sleepIn(+e.target.value); }} className="min-h-12 rounded-lg border border-line bg-bg px-3"><option value={0}>בסוף הדף</option><option value={5}>אחרי 5 דקות</option><option value={15}>אחרי 15 דקות</option><option value={30}>אחרי 30 דקות</option></select></label></>}
      <span role="status" className="text-muted">{now.msg}</span>
    </div>
  );
}
