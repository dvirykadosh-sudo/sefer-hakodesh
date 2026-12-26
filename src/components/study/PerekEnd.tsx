"use client";

import { useState } from "react";
import InfoDialog from "@/components/ui/InfoDialog";
import { formatDualDate } from "@/lib/browser-tools";
import { findBook, parseAmud } from "@/lib/catalog";
import { perekAt, perakimOf, type Perek } from "@/lib/perakim";
import { ordinal } from "@/lib/ordinal";

/** הפרק שנגמר בסוף העמוד הזה, אם נגמר כאן פרק */
export function perekEnding(title: string, section: string, next: string | null): { p: Perek; last: boolean } | null {
  const all = perakimOf(title);
  if (!all.length) return null;
  if (!next || !next.includes(".")) { const p = all.at(-1)!; return { p, last: true }; }
  // פרק שנגמר באמצע העמוד
  const mid = all.findLast((x) => x.section === section && x.segment > 1 && x.n > 1);
  if (mid) return { p: all[mid.n - 2], last: false };
  const start = all.find((x) => x.section === next.split(".")[1] && x.segment === 1);
  const p = start && all[start.n - 2];
  return p && perekAt(title, section, 999)?.n === p.n ? { p, last: false } : null;
}

export function EndOrnament() {
  return <svg viewBox="0 0 420 70" className="pe-orn" aria-hidden><path d="M20 35H150M270 35H400" stroke="currentColor" strokeWidth="1.5" /><path d="M150 35q15-26 30 0t30 0q15-26 30 0t30 0M150 35q15 26 30 0t30 0q15 26 30 0t30 0" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M210 12l7 16 17 1-13 11 4 17-15-9-15 9 4-17-13-11 17-1Z" fill="currentColor" /><circle cx="20" cy="35" r="4" fill="currentColor" /><circle cx="400" cy="35" r="4" fill="currentColor" /></svg>;
}

/** סוף פרק או סוף מסכת: עיטור, ועמוד ״הדרן״ לשמור או להדפיס */
export default function PerekEnd({ title, section, next }: { title: string; section: string; next: string | null }) {
  const [open, setOpen] = useState(false), e = perekEnding(title, section, next), b = findBook(title);
  if (!e || !b) return null;
  const from = parseAmud(e.p.section)?.daf ?? 2, to = parseAmud(section)?.daf ?? from, name = e.last ? `מסכת ${b.he}` : e.p.he;
  return (
    <div className="pe" data-perek-end={e.last ? "masechet" : e.p.n}>
      <EndOrnament />
      <p>{e.last ? `סליקא לה מסכת ${b.he}` : `סליק פרק ${e.p.he}`}</p>
      <button type="button" className="no-print" onClick={() => setOpen(true)}>עמוד ״הדרן עלך״</button>
      {open && (
        <InfoDialog title={`הדרן עלך ${name}`} onClose={() => setOpen(false)} wide>
          <div className="hd" data-hadran>
            <EndOrnament />
            <p className="hd-a">הדרן עלך</p>
            <p className="hd-b">{name}</p>
            <p className="hd-c">{e.last ? `${perakimOf(title).length} פרקים` : `${ordinal(e.p.n)} במסכת ${b.he}`}, {to - from + 1 === 1 ? "דף אחד" : `${(e.last ? to - 1 : to - from + 1)} דפים`}</p>
            <p className="hd-d">{formatDualDate(new Date())}</p>
            <EndOrnament />
          </div>
          <button type="button" className="press mt-4 min-h-11 rounded-lg bg-accent px-6 font-semibold text-bg" onClick={() => { const h = document.documentElement; h.classList.add("print-hadran"); addEventListener("afterprint", () => h.classList.remove("print-hadran"), { once: true }); window.print(); }}>הדפסה</button>
        </InfoDialog>
      )}
    </div>
  );
}
