"use client";

import { useEffect, useRef, useState } from "react";
import type { Bit, Block } from "@/lib/torah-scroll";

const T = ({ b }: { b: Bit }) => <span data-v={b.v} dangerouslySetInnerHTML={{ __html: b.t }} />;

export default function ScrollView({ bare, full }: { bare: Block[]; full: Block[] }) {
  const [mode, setMode] = useState<"bare" | "full">("bare"), [size, setSize] = useState(1.6), [cols, setCols] = useState(false);
  const roll = useRef<HTMLDivElement>(null);
  useEffect(() => { const s = Number(localStorage.getItem("sefer:scroll-size")); if (s >= 1 && s <= 3) setSize(s); }, []);
  const bigger = (d: number) => setSize((s) => { const n = Math.min(3, Math.max(1, +(s + d).toFixed(1))); localStorage.setItem("sefer:scroll-size", String(n)); return n; });
  const blocks = mode === "full" ? full : bare;
  const B = "press min-h-11 rounded-lg border border-line px-4 hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent-soft aria-pressed:font-semibold";
  return (
    <>
      <div className="no-print mt-5 flex flex-wrap gap-2" data-scroll-tools>
        {([["bare", "כמו בספר"], ["full", "עם ניקוד וטעמים"]] as const).map(([m, l]) => <button key={m} type="button" className={B} aria-pressed={mode === m} onClick={() => setMode(m)}>{l}</button>)}
        <button type="button" className={B} aria-pressed={cols} onClick={() => setCols((c) => !c)}>יריעה נגללת</button>
        <button type="button" className={B} aria-label="א−, הקטנת האותיות" onClick={() => bigger(-0.2)}>א−</button>
        <button type="button" className={B} aria-label="א+, הגדלת האותיות" onClick={() => bigger(0.2)}>א+</button>
        {cols && <><button type="button" className={B} onClick={() => roll.current?.scrollBy({ left: roll.current.clientWidth * 0.8, behavior: "smooth" })}>לטור הקודם</button><button type="button" className={B} onClick={() => roll.current?.scrollBy({ left: -roll.current.clientWidth * 0.8, behavior: "smooth" })}>לטור הבא</button></>}
      </div>
      <div className="st-frame mt-6" data-st={mode}>
        <span className="st-pole" aria-hidden />
        <div ref={roll} className={`st-sheet scrollbar-thin ${cols ? "st-cols" : ""}`} style={{ fontSize: `${size}rem` }} tabIndex={0} role="region" aria-label="הטקסט">
          {blocks.map((b, i) => b.kind === "text" ? (
            <p key={i} className="st-text">{b.bits.map((x, j) => <span key={j}><T b={x} />{x.end === "p" ? <><span className="st-pe" title="פרשה פתוחה" /><br /></> : x.end === "s" ? <span className="st-samekh" title="פרשה סתומה" /> : " "}</span>)}</p>
          ) : (
            <div key={i} className={`st-song st-${b.kind}`} data-song={b.kind}>{b.rows!.map((r, j) => <p key={j} data-k={r.length}>{r.map((x, k) => <span key={k} dangerouslySetInnerHTML={{ __html: x }} />)}</p>)}</div>
          ))}
        </div>
        <span className="st-pole" aria-hidden />
      </div>
    </>
  );
}
