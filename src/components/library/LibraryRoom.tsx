"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export interface Cab { id: string; he: string; n: number; color: string; books: { he: string; href: string; w: number }[] }
/** הספרייה כחדר: ארונות משני צדי המעבר, הליכה בחיצים, ומפה ממבט־על */
export default function LibraryRoom({ cabs }: { cabs: Cab[] }) {
  const [z, setZ] = useState(0), [at, setAt] = useState<number | null>(null), box = useRef<HTMLDivElement>(null), touch = useRef(0), rows = Math.ceil(cabs.length / 2), GAP = 430, [W, setW] = useState(760);
  const cz = (i: number) => -(Math.floor(i / 2) * GAP + (W > 600 ? 620 : 1150)), side = (i: number) => (i % 2 ? -1 : 1);
  const cam = at === null ? `translateZ(900px) translate3d(0,0,${z * GAP}px)` : `translateZ(${900 - W / 2 - 150}px) rotateY(${side(at) * 90}deg) translate3d(0,0,${-cz(at)}px)`;
  const step = (d: number) => { if (at !== null) { setAt((at + (d > 0 ? 2 : -2) + cabs.length) % cabs.length); } else setZ((v) => Math.max(0, Math.min(rows - 1, v + d))); };
  const go = (i: number | null) => { if (i === null) setZ(at === null ? 0 : Math.max(0, Math.floor(at / 2) - 0)); setAt(i); };
  useEffect(() => { const el = box.current!; const k = (e: KeyboardEvent) => { if (e.key === "ArrowUp") { e.preventDefault(); step(1); } else if (e.key === "ArrowDown") { e.preventDefault(); step(-1); } else if (e.key === "Escape") go(null); else if (at === null && e.key === "ArrowRight") go(Math.min(cabs.length - 1, z * 2)); else if (at === null && e.key === "ArrowLeft") go(Math.min(cabs.length - 1, z * 2 + 1)); }; el.addEventListener("keydown", k); return () => el.removeEventListener("keydown", k); });
  useEffect(() => { const f = () => setW(innerWidth < 700 ? 460 : 760); f(); addEventListener("resize", f); return () => removeEventListener("resize", f); }, []);
  const B = "press min-h-12 rounded-lg border border-line bg-surface px-5 text-lg disabled:opacity-40";
  return (
    <div data-library-room={at ?? "hall"} style={{ ["--rw" as string]: `${W + 20}px` }}>
      <div ref={box} className="rm" tabIndex={0} role="group" aria-label="חדר הספרייה. חץ למעלה ולמטה להליכה, חץ ימינה ושמאלה לפנייה לארון" onPointerDown={(e) => { touch.current = e.clientY; }} onPointerUp={(e) => { const d = e.clientY - touch.current; if (e.pointerType === "touch" && Math.abs(d) > 40 && at === null) step(d > 0 ? 1 : -1); }}>
        <div className="rm-w" style={{ transform: cam }}>
          <i className="rm-floor" /><i className="rm-ceil" />
          <i className="rm-end" style={{ transform: `translate(-50%,-50%) translateZ(${-(rows * GAP + 870)}px)` }} />
          {Array.from({ length: rows + 2 }, (_, i) => <i key={i} className="rm-lamp" style={{ transform: `translate(-50%,-50%) translate3d(0,-250px,${-i * GAP - 100}px)` }} />)}
          {[1, -1].map((s) => <i key={s} className="rm-wall" style={{ transform: `translate(-50%,-50%) translate3d(${s * (W / 2 + 6)}px,0,${-(rows * GAP) / 2}px) rotateY(${-s * 90}deg)`, width: rows * GAP + 2400 }} />)}
          {cabs.map((c, i) => (
            <section key={c.id} className="rm-cab" data-on={at === i || undefined} aria-label={`הארון של ${c.he}`} style={{ transform: `translate(-50%,-50%) translate3d(${side(i) * (W / 2)}px,20px,${cz(i)}px) rotateY(${-side(i) * 90}deg)`, ["--cb" as string]: c.color }} onClick={() => at !== i && go(i)}>
              <h2><button type="button" tabIndex={at === i ? -1 : 0} onClick={(e) => { e.stopPropagation(); go(i); }}>{c.he}</button></h2>
              <i className="rm-gl" aria-hidden /><i className="rm-gl rm-gl2" aria-hidden /><ul inert={at !== i}>{c.books.map((b) => <li key={b.href} style={{ width: b.w }}><Link href={b.href} title={b.he}><span>{b.he}</span></Link></li>)}</ul>
              <Link inert={at !== i} className="rm-more" href={`/library?corpus=${c.id}`}>{c.n > c.books.length ? `לכל ${c.n} הספרים` : "לרשימה המלאה"}</Link>
            </section>
          ))}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {at === null ? <><button type="button" className={B} disabled={z >= rows - 1} onClick={() => step(1)}>קדימה</button><button type="button" className={B} disabled={!z} onClick={() => step(-1)}>אחורה</button></> : <><button type="button" className={B} onClick={() => go(null)}>חזרה למעבר</button><button type="button" className={B} onClick={() => setAt((at + 1) % cabs.length)}>לארון הבא</button></>}
      </div>
      <section className="mt-12"><h2 className="font-serif text-3xl font-bold">החדר ממבט־על</h2><p className="mt-1 text-muted">כל צבע הוא תחום. גודל האזור לפי מספר הספרים.</p>
        <div className="rm-map">{cabs.map((c, i) => <button key={c.id} type="button" aria-pressed={at === i} onClick={() => { go(i); box.current?.scrollIntoView({ block: "center" }); }} style={{ background: c.color, flexGrow: Math.sqrt(c.n) }}><b>{c.he}</b><span>{c.n}</span></button>)}</div>
      </section>
    </div>
  );
}
