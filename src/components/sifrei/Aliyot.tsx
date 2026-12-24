"use client";

import Link from "next/link";
import { ALIYAH_NAMES, shnayimCount, toggleShnayim, type Aliyah } from "@/lib/aliyot";
import { shnayimStore } from "@/lib/shnayim-store";
import { studyHref, toHebrewNumeral } from "@/lib/refs";

const READS: [number, string][] = [[1, "מקרא"], [2, "מקרא"], [4, "תרגום"]];

/** שבע העליות של הפרשה, עם סימון אישי של שניים מקרא ואחד תרגום. הסימון נשמר בדפדפן בלבד */
export default function Aliyot({ id, he, en, list }: { id: string; he: string; en: string; list: Aliyah[] }) {
  const all = shnayimStore.use();
  const mine = all[id];
  const n = shnayimCount(mine);
  const at = (c: number, v: number) => `${toHebrewNumeral(c)}, ${toHebrewNumeral(v)}`;
  return (
    <div data-aliyot>
      <ol className="border-t border-line">
        {list.map(([c, v, c2, v2], i) => (
          <li key={i} className="flex flex-wrap items-center justify-between gap-x-4 border-b border-line py-1">
            <Link href={studyHref(`${en}.${c}.${v}`)} className="flex min-h-11 flex-1 items-center gap-3 hover:text-accent">
              <b className="w-16 font-serif text-lg">{ALIYAH_NAMES[i]}</b>
              <span className="whitespace-nowrap text-muted">{at(c, v)} – {c2 === c ? toHebrewNumeral(v2) : at(c2, v2)}</span>
            </Link>
            <span role="group" aria-label={`שניים מקרא ואחד תרגום, ${ALIYAH_NAMES[i]}`} className="flex">
              {READS.map(([bit, label], k) => (
                <label key={bit} className="flex min-h-11 min-w-11 cursor-pointer items-center gap-1.5 px-1.5 text-sm">
                  <input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={!!((mine?.[i] ?? 0) & bit)} onChange={() => shnayimStore.set(toggleShnayim(shnayimStore.get(), id, i, bit))} aria-label={`${ALIYAH_NAMES[i]}, ${label}${k === 1 ? " בפעם השנייה" : ""}`} />
                  <span aria-hidden>{label}</span>
                </label>
              ))}
            </span>
          </li>
        ))}
      </ol>
      <p role="status" className="mt-3 flex min-h-11 flex-wrap items-center gap-x-4 text-muted">
        {n === 21 ? `סיימתם שניים מקרא ואחד תרגום בפרשת ${he}. יישר כוח!` : n ? `סימנתם ${n} מתוך 21 קריאות` : "שניים מקרא ואחד תרגום: מסמנים כל קריאה, והסימון נשמר במכשיר הזה."}
        {n > 0 && <button type="button" className="press min-h-11 font-semibold text-accent underline underline-offset-4" onClick={() => { const { [id]: _, ...rest } = shnayimStore.get(); shnayimStore.set(rest); }}>ניקוי הסימון</button>}
      </p>
    </div>
  );
}
