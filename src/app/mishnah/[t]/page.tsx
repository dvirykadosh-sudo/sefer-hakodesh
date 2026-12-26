import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TopHead from "@/components/ui/TopHead";
import { SEDER_SCENE } from "@/components/ui/PageScene";
import { countOf } from "@/lib/count";
import { toHebrewNumeral } from "@/lib/refs";
import { mishnahText, slugOf, tractate, tractateNotes, TRACTATES } from "@/lib/mishnah-local";

type P = { params: Promise<{ t: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const b = tractate((await params).t); return b ? { openGraph: { images: [ogPage("/mishnah")] }, title: `מסכת ${b.he.replace(/^משנה /, "")}`, description: tractateNotes(b)?.i } : { title: "מסכת לא נמצאה" }; }
export default async function TractatePage({ params }: P) {
  const b = tractate((await params).t); if (!b) notFound();
  const n = tractateNotes(b), t = mishnahText(b), he = b.he.replace(/^משנה /, ""), i = TRACTATES.indexOf(b), next = TRACTATES[i + 1];
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t={`מסכת ${he}`} d={`${b.group}. ${countOf(t.length, "פרקים")}, ${countOf(t.flat().length, "משניות")}.`} scene={SEDER_SCENE[b.group]} up={{ href: "/mishnah", label: "המשנה" }} />
      {n && <section className="mt-8"><p className="max-w-3xl text-xl leading-loose">{n.i}</p><h2 className="mt-8 font-serif text-3xl font-bold">שלושה נושאים מרכזיים</h2><ol className="mt-3 grid gap-3 sm:grid-cols-3">{n.k.map((k) => <li key={k} className="border-t-2 border-gold pt-3 font-serif text-xl font-bold">{k}</li>)}</ol></section>}
      <h2 className="mt-12 font-serif text-3xl font-bold">פרק אחר פרק</h2>
      <ol className="mt-2 divide-y divide-line" data-tractate={t.length}>{t.map((c, k) => <li key={k}><Link href={`/study/${slugOf(b)}.${k + 1}`} className="grid gap-1 py-4 hover:text-accent sm:grid-cols-[7rem_1fr]"><span><b className="font-serif text-xl">פרק {toHebrewNumeral(k + 1)}</b><span className="block text-muted">{countOf(c.length, "משניות")}</span></span><span className="text-lg leading-relaxed">{n?.ch[k]?.s ?? `${c[0].replace(/<[^>]*>/g, "").split(" ").slice(0, 8).join(" ")}…`}</span></Link></li>)}</ol>
      {next && <p className="mt-8"><Link href={`/mishnah/${slugOf(next)}`} className="inline-flex min-h-12 items-center text-lg text-accent underline underline-offset-4">למסכת הבאה: {next.he.replace(/^משנה /, "")}</Link></p>}
    </main>
  );
}
