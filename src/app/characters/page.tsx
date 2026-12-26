import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TopHead from "@/components/ui/TopHead";
import { characters } from "@/lib/people";
import { countOf } from "@/lib/count";
import { toHebrewNumeral } from "@/lib/refs";
import { TANAKH } from "@/lib/tanakh-local";

const description = "מי מופיע בכל ספר, ובאיזה פרק.";
export const metadata: Metadata = { title: "האישים בספרי התנ״ך", description, openGraph: { title: "האישים בספרי התנ״ך", description, images: [ogPage("/characters")] } };
export default async function CharactersPage({ searchParams }: { searchParams: Promise<{ b?: string }> }) {
  const en = (await searchParams).b ?? "Genesis", b = TANAKH.find((x) => x.en === en);
  if (!b) notFound();
  const l = characters(en).slice(0, 40), max = Math.max(1, ...l.flatMap((x) => x.ch)), url = en.replace(/ /g, "_");
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <TopHead t="האישים בספר" d={description} scene="olive" />
      <form action="/characters" className="mt-8 flex flex-wrap items-end gap-3"><label className="text-lg">ספר <select name="b" defaultValue={en} className="ms-2 min-h-12 rounded-lg border border-line bg-surface px-3 text-lg">{TANAKH.map((x) => <option key={x.en} value={x.en}>{x.he}</option>)}</select></label><button className="press min-h-12 rounded-lg bg-accent px-6 text-lg font-bold text-bg">הצגה</button></form>
      <h2 className="mt-10 font-serif text-4xl font-bold">{b.he}</h2>
      {!l.length && <p className="mt-4 text-lg">לא מצאנו בספר הזה שמות מהרשימה שלנו.</p>}
      <ul className="mt-4 divide-y divide-line" data-characters={l.length}>{l.map((x) => { const at = x.ch.flatMap((n, i) => (n ? [i + 1] : [])); return (
        <li key={x.name} className="grid gap-2 py-4 sm:grid-cols-[9rem_1fr]">
          <div><b className="font-serif text-2xl">{x.name}</b><Link href={`/study/${x.first}`} className="block min-h-6 text-muted underline underline-offset-4 hover:text-accent">{countOf(x.total, "פסוקים")}</Link></div>
          <div className="flex flex-wrap items-end gap-1">{at.map((c) => <Link key={c} href={`/study/${url}.${c}`} title={`פרק ${toHebrewNumeral(c)}: ${countOf(x.ch[c - 1], "פסוקים")}`} aria-label={`פרק ${toHebrewNumeral(c)}, ${countOf(x.ch[c - 1], "פסוקים")}`} className="grid min-h-9 min-w-9 place-items-center rounded-md px-1 font-serif hover:outline hover:outline-2 hover:outline-accent" style={{ background: `color-mix(in oklab, var(--accent) ${Math.round(8 + (x.ch[c - 1] / max) * 34)}%, transparent)` }}>{toHebrewNumeral(c)}</Link>)}</div>
        </li>); })}</ul>
      <p className="mt-8 max-w-3xl leading-relaxed text-muted">נספרו 40 השמות הנפוצים מרשימה של אישים מרכזיים. שבט או ממלכה שנקראים על שם אדם, כמו יהודה, נספרים יחד איתו, וגם שני אנשים בעלי שם אחד.</p>
    </main>
  );
}
