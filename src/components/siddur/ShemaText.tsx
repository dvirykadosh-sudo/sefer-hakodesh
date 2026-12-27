"use client";
import { useState } from "react";
export interface ShemaPart { t: string; ref: string; href: string; v: [string, string, string]; after?: string }
const MODES = ["עם טעמים", "עם ניקוד", "אותיות בלבד"];
/** קריאת שמע על קלף: עם טעמים, עם ניקוד, או אותיות בלבד. הנוסחים מוכנים מהשרת */
export default function ShemaText({ parts }: { parts: ShemaPart[] }) {
  const [m, setM] = useState(0);
  return (
    <>
      <div role="group" aria-label="איך להציג את הנוסח" className="no-print mt-8 flex flex-wrap gap-2">
        {MODES.map((l, i) => <button key={l} type="button" aria-pressed={m === i} onClick={() => setM(i)} className={`press min-h-11 rounded-lg border px-4 text-lg ${m === i ? "border-accent bg-accent-soft font-bold" : "border-line"}`}>{l}</button>)}
      </div>
      {parts.map((p) => (
        <section key={p.ref} className="shema-s" data-shema>
          <h2>{p.t}</h2>
          <p className="stam" dangerouslySetInnerHTML={{ __html: p.v[m] }} />
          {p.after && <p className="shema-quiet">{p.after}<small>בלחש</small></p>}
          <a href={p.href}>{p.ref}, עם המפרשים</a>
        </section>
      ))}
    </>
  );
}
