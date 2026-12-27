import Link from "next/link";
import KnowView from "@/components/ask/KnowView";
import FilterList from "@/components/words/FilterList";
import { knowOf, knowSource, type KnowKind } from "@/lib/know";
import { softName } from "@/lib/puzzles";
import { toAnswer } from "@/lib/know-answer";
/** רשימה מלאה של סוג אחד מן המאגר, עם חיפוש וקפיצה לקבוצה */
export default function KnowList({ kind, label, unit }: { kind: KnowKind; label: string; unit: string }) {
  const l = knowOf(kind), first = new Set<string>(), groups = [...new Set(l.map((k) => k.g))];
  return <>
    {groups.length > 1 && <nav aria-label="קבוצות" className="no-print mt-5 flex flex-wrap gap-x-5">{groups.map((g, i) => <a key={g} href={`#g${i}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{g}</a>)}</nav>}
    <FilterList label={label} unit={unit} className="mt-4" items={l.map((k, i) => {
      const head = !first.has(k.g) && groups.length > 1; first.add(k.g);
      const s = knowSource(k.ref);
      return { k: `${i}`, s: `${k.t} ${k.x} ${k.g} ${(k.words ?? []).join(" ")}`.replace(/[״׳]/g, ""), el: <>
        {head && <h2 id={`g${groups.indexOf(k.g)}`} className="scroll-mt-24 pt-10 pb-3 font-serif text-4xl font-bold">{k.g}</h2>}
        <article className="border-t border-line py-5" data-know-item><h3 className="font-serif text-2xl font-bold">{k.t}</h3>
          {kind === "when" ? <KnowView k={toAnswer(k)} /> : <>{k.x && <p className="mt-1 max-w-2xl text-lg leading-relaxed">{k.x}</p>}
            {s ? <details><summary className="flex min-h-11 cursor-pointer items-center text-accent">{s.he}</summary><p className="max-w-2xl pb-2 font-serif text-xl leading-loose">{s.v.map((v) => softName(v.t)).join(" ")}</p><Link href={s.href} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">לפתוח במקום</Link></details> : <p className="mt-1 text-muted">מנהג. לא מצאנו לו מקור קדום.</p>}</>}
        </article></> };
    })} />
  </>;
}
