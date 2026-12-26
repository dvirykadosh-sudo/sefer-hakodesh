import { ogPage } from "@/lib/og";
import { countOf } from "@/lib/count";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { searchMachzor } from "@/lib/machzor";
import { searchSiddur } from "@/lib/siddur";

export const metadata: Metadata = { openGraph: { images: [ogPage("/siddur/search")] }, title: "חיפוש בסידור ובמחזור" };

export default async function SiddurSearch({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").slice(0, 60);
  const inSiddur = q ? searchSiddur(q).slice(0, 40) : [];
  const { hits: inMachzor, pending } = q ? await searchMachzor(q) : { hits: [], pending: false };
  const total = inSiddur.length + inMachzor.length;
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/siddur", label: "סידור עדות המזרח" }, { label: "חיפוש" }]} />
      <h1 className="font-serif text-5xl font-bold">חיפוש בסידור ובמחזור</h1>
      <form role="search" className="mt-6 flex gap-2">
        <input name="q" type="search" defaultValue={q} required minLength={2} aria-label="חיפוש בסידור ובמחזור" className="min-h-12 min-w-0 flex-1 rounded-lg border px-4 text-lg" />
        <button className="press rounded-lg bg-accent px-6 font-semibold text-bg">חיפוש</button>
      </form>
      {q && <p className="mt-5 text-muted" role="status">{total ? `${countOf(total, "מקומות")} עם ״${q}״` : `״${q}״ לא נמצא בסידור ובמחזור. נסו מילה אחת מתוך התפילה, בלי ניקוד.`}</p>}
      {pending && <p className="mt-2 text-muted">מחזור ראש השנה עוד נטען. חיפוש חוזר בעוד רגע יכלול גם אותו.</p>}
      {([["בסידור", inSiddur], ["במחזור ובסליחות", inMachzor]] as const).filter(([, hits]) => hits.length).map(([t, hits]) => (<section key={t} className="mt-10"><h2 className="font-serif text-3xl font-bold">{t}</h2>
      <ul className="mt-3 border-t border-line">
        {hits.map((h) => <li key={h.href} className="border-b border-line"><Link href={h.href} prefetch={false} className="group block py-4"><span className="text-sm text-muted">{h.group}</span><span className="block font-serif text-xl font-bold group-hover:text-accent">{h.part}</span><span className="block font-serif text-lg leading-relaxed text-muted">{h.snippet}</span></Link></li>)}
      </ul></section>))}
    </main>
  );
}
