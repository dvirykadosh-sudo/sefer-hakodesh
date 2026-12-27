import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { knowSource, nicknames } from "@/lib/know";

const description = "ירובעל, הנשר הגדול, הדסה או ריש לקיש. מחפשים כל שם או כינוי, ומוצאים מי זה.";
export const metadata: Metadata = { title: "שמות וכינויים", description, openGraph: { title: "שמות וכינויים", description, images: [ogPage("/nicknames")] } };
export const dynamic = "force-static";
const bare = (s: string) => s.replace(/[״׳]/g, "");
export default function Page() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="שמות וכינויים" d={description} scene="beit-midrash" />
      <FilterList label="שם או כינוי (אפשר בלי גרשיים)" unit="שמות" className="mt-4 border-t border-line" items={nicknames().map((n) => { const s = knowSource(n.ref), all = [n.n, ...n.al].join(" "); return { k: n.n, s: `${all} ${bare(all)}`, el: (
        <article className="border-b border-line py-5"><h2 className="font-serif text-3xl font-bold">{n.n}</h2><p className="mt-1 text-lg"><span className="text-muted">נקרא גם:</span> {n.al.join(", ")}</p><p className="mt-1 max-w-2xl text-lg leading-relaxed">{n.x}</p>
          {s && <Link href={s.href} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{s.he}</Link>}</article>) }; })} />
    </main>
  );
}
