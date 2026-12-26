"use client";
import { useState } from "react";
import { ART } from "@/data/kid-art";
type Row = [string, string, string, string, string];
const Pic = ({ a }: { a: string }) => <svg viewBox="0 0 100 100" className="k-art !h-28 !w-28" aria-hidden dangerouslySetInnerHTML={{ __html: ART[a] }} />;
/** הסדר צעד אחר צעד לילדים, ומשחק: מה בא אחרי מה */
export default function SederKids({ rows }: { rows: Row[] }) {
  const [open, setOpen] = useState<number[]>([]), [at, setAt] = useState(0), [say, setSay] = useState("");
  const opts = at < rows.length ? [at, (at + 4) % rows.length, (at + 9) % rows.length].sort((a, b) => ((a * 7 + at) % 5) - ((b * 7 + at) % 5) || a - b) : [];
  const pick = (i: number) => { if (i === at) { setSay(`נכון. ${rows[i][0]}.`); setAt(at + 1); } else setSay(`עוד לא. ${rows[i][0]} בא ${i > at ? "אחר כך" : "קודם"}.`); };
  return <><ol className="mt-8 grid gap-x-12 border-t border-line md:grid-cols-2" data-seder-kids>{rows.map((r, i) => <li key={r[0]} className="flex gap-5 border-b border-line py-6" style={{ breakInside: "avoid" }}><Pic a={r[4]} /><div><h2 className="font-serif text-3xl font-bold">{i + 1}. {r[0]}</h2><p className="mt-1 text-xl leading-relaxed">{r[1]}</p><p className="mt-2 text-lg font-bold">{r[2]}</p>{open.includes(i) ? <p role="status" className="text-xl text-gold">{r[3]}</p> : <button type="button" className="btn btn-2 mt-1" aria-label={`תשובה: ${r[2]}`} onClick={() => setOpen([...open, i])}>תשובה</button>}</div></li>)}</ol>
    <section className="no-print mt-14" aria-labelledby="sk-g"><h2 id="sk-g" className="font-serif text-4xl font-bold">מה עכשיו?</h2><p className="mt-2 text-xl">{at === 0 ? "מה השלב הראשון בסדר?" : at < rows.length ? `אחרי ${rows[at - 1][0]} בא...` : "סידרתם את כל הסדר!"}</p>
      <div className="mt-4 flex flex-wrap gap-3">{opts.map((i) => <button key={i} type="button" className="btn btn-1 text-xl" onClick={() => pick(i)}>{rows[i][0]}</button>)}{at >= rows.length && <button type="button" className="btn btn-1" onClick={() => { setAt(0); setSay(""); }}>שוב</button>}</div><p role="status" className="mt-3 min-h-8 text-xl">{say}</p></section></>;
}
