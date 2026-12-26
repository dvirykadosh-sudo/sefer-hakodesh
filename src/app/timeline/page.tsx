import { ogPage } from "@/lib/og";
import PageScene from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import WideTime from "@/components/world/WideTime";
import { TIMELINE } from "@/data/timeline";

const description = "ציר הזמן של עם ישראל: מבריאת העולם ועד ימינו, עם השנה העברית וקישור לפסוק.";
export const metadata: Metadata = { title: "ציר הזמן", description, openGraph: { title: "ציר הזמן", description, images: [ogPage("/timeline")] } };

export default function TimelinePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <PageScene name="babylon" y="55%" />
      <div className="no-print"><Breadcrumbs items={[{ label: "ציר הזמן" }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">ציר הזמן</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">מבריאת העולם ועד ימינו. השנים הקדומות הן לפי המניין המסורתי, ובמחקר יש להן גם תאריכים אחרים.</p>
      <WideTime />
      <p className="no-print mt-4 flex flex-wrap gap-x-8"><Link href="/chain" className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">שלשלת הקבלה</Link><Link href="/kings" className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">מלכי יהודה וישראל</Link></p>
      {TIMELINE.map((e, i) => (
        <section key={e.h} className="mt-14" aria-labelledby={`t${i}`}>
          <h2 id={`t${i}`} className="font-serif text-3xl font-bold sm:text-4xl">{e.h}</h2>
          <ol className="tl mt-5">{e.items.map((x) => (
            <li key={x.t} className="break-inside-avoid"><b className="text-accent">{x.y}</b><div><h3 className="font-serif text-2xl font-bold">{x.href ? <Link href={x.href} className="underline decoration-line underline-offset-8 hover:text-accent">{x.t}</Link> : x.t}</h3><p className="mt-1 text-lg leading-relaxed">{x.x}</p></div></li>
          ))}</ol>
        </section>
      ))}
      <div className="no-print mt-12"><PrintButton label="הדפסת ציר הזמן" /></div>
    </main>
  );
}
