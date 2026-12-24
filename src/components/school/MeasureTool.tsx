"use client";

import { useState } from "react";
import { LENGTH, measure, VOLUME } from "@/lib/measures";

export default function MeasureTool() {
  const [n, setN] = useState("1"), [u, setU] = useState("אמה");
  const kind = LENGTH.some((x) => x[0] === u) ? "length" as const : "volume" as const, by = [...LENGTH, ...VOLUME].find((x) => x[0] === u)![1], c = Number(n), ok = Number.isFinite(c) && c > 0 && c <= 1_000_000;
  const box = "mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3 text-lg";
  return (
    <section className="no-print mt-10 rounded-2xl border border-line bg-surface p-6" aria-labelledby="mt-h" data-measure>
      <h2 id="mt-h" className="font-serif text-3xl font-bold">ממיר מידות</h2>
      <div className="mt-4 flex flex-wrap items-end gap-3"><label>כמות<input type="number" min="0" step="any" inputMode="decimal" value={n} onChange={(e) => setN(e.target.value)} className={`${box} w-32`} /></label><label>מידה<select value={u} onChange={(e) => setU(e.target.value)} className={box}><optgroup label="אורך">{LENGTH.map(([t]) => <option key={t}>{t}</option>)}</optgroup><optgroup label="נפח">{VOLUME.map(([t]) => <option key={t}>{t}</option>)}</optgroup></select></label></div>
      <div role="status" className="mt-4 text-xl leading-loose">{ok ? <><p>לפי ר׳ חיים נאה: <b>{measure(kind, c, by, 0)}</b></p><p>לפי החזון איש: <b>{measure(kind, c, by, 1)}</b></p></> : <p>כתבו מספר גדול מאפס, עד מיליון.</p>}</div>
      <p className="mt-2 text-muted">החישוב מקורב ומיועד ללימוד. במעשה שואלים רב.</p>
    </section>
  );
}
