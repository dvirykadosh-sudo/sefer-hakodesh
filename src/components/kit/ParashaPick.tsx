"use client";

import { useState } from "react";
import InfoDialog from "@/components/ui/InfoDialog";
import { PARASHOT } from "@/data/parashot";
import { coverOf } from "@/lib/covers";
import { PARASHA_IDS } from "@/lib/parasha-ids";

const BOOKS: [string, string][] = [["Genesis", "בראשית"], ["Exodus", "שמות"], ["Leviticus", "ויקרא"], ["Numbers", "במדבר"], ["Deuteronomy", "דברים"]];
/** בחירת פרשה מתוך הכריכות. n מתחיל מ-1 */
export default function ParashaPick({ n, onPick, name }: { n: number; onPick?: (n: number) => void; name?: string }) {
  const [v, setV] = useState(n), [open, setOpen] = useState(false), p = PARASHOT[v - 1], [b, setB] = useState<string>(p.book);
  const src = (i: number) => `/covers/${coverOf(PARASHOT[i].book)!.code}-${PARASHA_IDS[i]}-s.webp`;
  return (
    <>
      {name && <input type="hidden" name={name} value={v} />}
      <button type="button" className="pp-b" onClick={() => { setB(p.book); setOpen(true); }} aria-haspopup="dialog" data-parasha-pick><img src={src(v - 1)} alt="" width={44} height={62} /><span><small>פרשת</small><b>{p.he}</b></span></button>
      {open && <InfoDialog wide title="בחירת פרשה" onClose={() => setOpen(false)}>
        <div className="flex flex-wrap gap-2" role="group" aria-label="חומש">{BOOKS.map(([en, he]) => <button key={en} type="button" className={`btn ${b === en ? "btn-1" : "btn-2"}`} aria-pressed={b === en} onClick={() => setB(en)}>{he}</button>)}</div>
        <ul className="pp-g">{PARASHOT.map((x, i) => x.book === b && <li key={x.he}><button type="button" aria-pressed={i + 1 === v} onClick={() => { setV(i + 1); setOpen(false); onPick?.(i + 1); }}><img src={src(i)} alt="" width={150} height={212} loading="lazy" /><b>{x.he}</b></button></li>)}</ul>
      </InfoDialog>}
    </>
  );
}
