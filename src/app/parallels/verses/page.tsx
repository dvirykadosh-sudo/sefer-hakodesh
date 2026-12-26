import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { countOf } from "@/lib/count";
import { localBook, plainText, TANAKH, verseRef } from "@/lib/tanakh-local";

const description = "פסוקים שכתובים מילה במילה ביותר ממקום אחד בתנ״ך.";
export const metadata: Metadata = { title: "פסוקים שחוזרים", description, openGraph: { title: "פסוקים שחוזרים", description, images: [ogPage("/parallels")] } };
export const dynamic = "force-static";
const bare = (s: string) => s.replace(/־/g, " ").replace(/[\u0591-\u05c7]/g, "").replace(/[^א-ת ]/g, "").replace(/\s+/g, " ").trim();
export default function RepeatsPage() {
  const m = new Map<string, { t: string; r: string[] }>();
  for (const b of TANAKH) (localBook(b.en) ?? []).forEach((c, ci) => c.forEach((h, vi) => { const t = plainText(h), k = bare(t), x = m.get(k) ?? { t, r: [] }; x.r.push(`${b.en.replace(/ /g, "_")}.${ci + 1}.${vi + 1}`); m.set(k, x); }));
  const l = [...m.values()].filter((x) => x.r.length > 1), often = l.filter((x) => x.r.length > 3).sort((a, b) => b.r.length - a.r.length), far = l.filter((x) => x.r.length <= 3 && bare(x.t).split(" ").length > 4);
  const Item = ({ x }: { x: (typeof l)[number] }) => <li className="py-5"><p className="font-serif text-2xl leading-loose">{x.t}</p><p className="mt-1 flex flex-wrap gap-x-5 text-muted"><span className="inline-flex min-h-11 items-center">{countOf(x.r.length, "מקומות")}:</span>{x.r.slice(0, 6).map((r) => <Link key={r} href={`/study/${r}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{verseRef(r)}</Link>)}{x.r.length > 6 && <span className="inline-flex min-h-11 items-center">ועוד</span>}</p></li>;
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="פסוקים שחוזרים" d={description} up={{ href: "/parallels", label: "פעמיים בתנ״ך" }} />
      <section className="mt-10"><h2 className="font-serif text-4xl font-bold">חוזרים הרבה</h2><ul className="mt-2 divide-y divide-line" data-often>{often.map((x) => <Item key={x.r[0]} x={x} />)}</ul></section>
      <section className="mt-12"><h2 className="font-serif text-4xl font-bold">פעמיים או שלוש</h2><ul className="mt-2 divide-y divide-line">{far.map((x) => <Item key={x.r[0]} x={x} />)}</ul></section>
      <p className="mt-8 max-w-2xl leading-relaxed text-muted">ההשוואה היא לפי האותיות, בלי ניקוד וטעמים. פסוקים קצרים מחמש מילים שחוזרים פעמיים או שלוש אינם כאן.</p>
    </main>
  );
}
