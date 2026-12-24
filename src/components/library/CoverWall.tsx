"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { phoneWallpaper } from "@/lib/cover-tools";
import { smallCover } from "@/lib/covers";
import { countOf } from "@/lib/count";

export type WallItem = { src: string; he: string; sub: string; href: string; group: string; w: number; h: number };

/** קיר הכריכות: כל הכריכות שציירנו, סינון לפי חלק, ותצוגה מלאה עם מעבר בחיצים */
export default function CoverWall({ items, groups }: { items: WallItem[]; groups: string[] }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [group, setGroup] = useState<string | null>(null);
  const [at, setAt] = useState(0);
  const list = group ? items.filter((i) => i.group === group) : items;
  const cur = list[at] ?? list[0];
  const move = (d: number) => setAt((n) => (n + d + list.length) % list.length);
  return (
    <div data-cover-wall>
      <div role="group" aria-label="סינון הכריכות" className="flex flex-wrap items-center gap-2">
        {[null, ...groups].map((g) => (
          <button key={g ?? "all"} type="button" aria-pressed={group === g} onClick={() => { setGroup(g); setAt(0); }} className={`press min-h-10 rounded-lg border px-4 ${group === g ? "border-accent bg-accent-soft font-bold" : "border-line"}`}>
            {g ?? "הכול"}
          </button>
        ))}
        <span role="status" className="ms-auto text-muted">{countOf(list.length, "כריכות")}</span>
      </div>
      <ul className="cw mt-8">
        {list.map((i, n) => (
          <li key={i.src}>
            <button type="button" onClick={() => { setAt(n); dlg.current?.showModal(); }} aria-haspopup="dialog" aria-label={`הכריכה של ${i.he} בגודל מלא`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={smallCover(i.src)} alt="" width={i.w} height={i.h} loading={n < 8 ? "eager" : "lazy"} decoding="async" />
            </button>
            <Link href={i.href} prefetch={false} className="mt-3 block text-center font-serif text-lg font-bold hover:text-accent">{i.he}</Link>
            <span className="block text-center text-sm text-muted">{i.sub}</span>
          </li>
        ))}
      </ul>
      <dialog
        ref={dlg}
        className="cover-zoom"
        aria-label={cur ? `כריכת ${cur.he}` : "כריכה"}
        onClick={(e) => e.target === e.currentTarget && dlg.current?.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(1);
          if (e.key === "ArrowRight") move(-1);
        }}
      >
        {cur && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cur.src} alt={`כריכת ${cur.he}`} width={cur.w} height={cur.h} />
            <div className="mt-4 flex max-w-[92vw] flex-wrap items-center justify-center gap-2 font-semibold [&>*]:min-h-11 [&>*]:rounded-lg [&>*]:border [&>*]:border-[#f3eddf]/60 [&>*]:px-4">
              <button type="button" onClick={() => move(-1)} className="press">הקודמת</button>
              <Link href={cur.href} className="press inline-flex items-center !border-[#f3eddf] bg-[#f3eddf] text-[#0f1a34]">לקריאה</Link>
              <a href={cur.src} download className="press inline-flex items-center gap-2"><Icon name="download" /> הורדה</a>
              <button type="button" onClick={() => phoneWallpaper(cur.src, cur.src.replace(/^.*\/|\.webp$/g, ""))} className="press">טפט לטלפון</button>
              <button type="button" onClick={() => dlg.current?.close()} className="press">סגירה</button>
              <button type="button" onClick={() => move(1)} className="press">הבאה</button>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
