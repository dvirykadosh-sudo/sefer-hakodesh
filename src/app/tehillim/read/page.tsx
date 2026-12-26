import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PassageText from "@/components/study/PassageText";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageScene from "@/components/ui/PageScene";
import { hebNumeral } from "@/lib/story-labels";
import { PSALM_SETS, psalm } from "@/lib/tanakh-sets";

type P = { searchParams: Promise<{ s?: string | string[]; from?: string | string[]; to?: string | string[] }> };
const find = async (q: P["searchParams"]) => { const { s, from, to } = await q, a = Number(from), b = Number(to);
  if (from !== undefined) return Number.isInteger(a) && Number.isInteger(b) && a >= 1 && b <= 150 && a <= b ? { id: "part", t: a === b ? `מזמור ${hebNumeral(a)}` : `מזמורים ${hebNumeral(a)} עד ${hebNumeral(b)}`, s: "החלק שלכם בספר התהילים", p: Array.from({ length: b - a + 1 }, (_, i) => a + i) } : undefined;
  return PSALM_SETS.find((x) => x.id === (s ?? "klali")); };
export async function generateMetadata({ searchParams }: P): Promise<Metadata> {
  const x = await find(searchParams), title = x ? `תהילים: ${x.t}` : "תהילים", description = x ? `${x.s}. המזמורים ברצף, באותיות גדולות.` : "";
  return { title, description, openGraph: { title, description, images: [ogPage("/tehillim/read")] } };
}
export default async function PsalmReadPage({ searchParams }: P) {
  const x = await find(searchParams);
  if (!x) notFound();
  const list = x.p.map((n) => [n, psalm(n)] as const);
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <PageScene name="harp" />
      <Breadcrumbs items={[{ href: "/tehillim", label: "תהילים" }, { label: x.t }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">{x.t}</h1>
      <p className="mt-3 text-lg text-muted">{x.s}.</p>
      <nav aria-label="מזמורים" className="my-6 flex flex-wrap gap-2">{x.p.map((n) => <a key={n} href={`#p${n}`} className="press grid min-h-12 min-w-14 place-items-center rounded-lg border border-line bg-surface px-3 font-serif text-xl hover:border-accent">{hebNumeral(n)}</a>)}</nav>
      {list.map(([n, p]) => p ? <PassageText key={n} id={`p${n}`} p={p} title={`מזמור ${hebNumeral(n)}`} /> : <p key={n}><Link href={`/study/Psalms.${n}`}>מזמור {hebNumeral(n)}</Link></p>)}
    </main>
  );
}
