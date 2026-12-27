import Link from "next/link";
import type { KnowAnswer } from "@/lib/ask";
import { softName } from "@/lib/puzzles";
/** תשובה בשלוש רמות: משפט, פסקה עם המקור, והרחבה */
export default function KnowView({ k }: { k: KnowAnswer }) {
  const wide = k.ok || k.no || k.sides.length > 0 || k.customs.length > 0 || k.more.length > 0;
  const halacha = k.label === "מתי מותר" || k.label === "טעם של מנהג";
  return (
    <div data-know>
      <p className="font-serif text-2xl leading-relaxed" data-level="1">{k.x}</p>
      {k.sources.map((s) => (
        <figure key={s.he} className="mt-5 border-s-4 border-[var(--gold)] ps-4" data-level="2">
          <blockquote className="!border-0 !p-0 font-serif text-xl leading-loose">{s.v.map((v) => softName(v.t)).join(" ")}</blockquote>
          <figcaption><Link href={s.href} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{s.he}</Link></figcaption>
        </figure>
      ))}
      {!k.sources.length && <p className="mt-3 text-muted">לא מצאנו לזה מקור קדום שאפשר להציג כאן.</p>}
      {wide && (
        <details className="mt-3 border-t border-line" data-level="3">
          <summary className="flex min-h-12 cursor-pointer items-center text-lg font-semibold">להרחבה</summary>
          <div className="space-y-4 pb-4 leading-relaxed">
            {k.ok && <p><b>כן:</b> {k.ok}</p>}
            {k.no && <p><b>לא:</b> {k.no}</p>}
            {k.sides.length > 0 && <dl className="space-y-2">{k.sides.map(([n, t]) => <div key={n}><dt className="font-semibold">{n}</dt><dd>{t}</dd></div>)}</dl>}
            {k.customs.map((c) => <div key={c.t}><h3 className="font-semibold">{c.t}</h3><p><b className="font-medium">עדות המזרח:</b> {c.s}</p><p><b className="font-medium">אשכנז:</b> {c.a}</p><Link href={c.href} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">בשולחן ערוך</Link></div>)}
            {k.more.length > 0 && <div><h3 className="font-semibold">באותו עניין</h3><ul className="flex flex-wrap gap-x-5">{k.more.map((m) => <li key={m}><Link href={`/ask?q=${encodeURIComponent(m)}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{m}</Link></li>)}</ul></div>}
          </div>
        </details>
      )}
      {halacha && <p className="mt-3 text-muted">זה לימוד, לא פסק. למעשה שואלים רב.</p>}
      <p className="no-print"><Link href={k.page[0]} className="inline-flex min-h-11 items-center font-semibold text-accent">{k.page[1]} ←</Link></p>
    </div>
  );
}
