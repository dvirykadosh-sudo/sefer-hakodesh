import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { gregDate, hebrewDate, todayIso } from "@/lib/halacha-days";
import { daysTo, FASTS, inDays, nextFast } from "@/lib/holidays";
import { heRefFromUrl, studyHref } from "@/lib/refs";

export const dynamic = "force-dynamic";
const description = "ימי הצום בשנה: מתי, למה, מה המקור ושאלה אחת לחשוב עליה.";
export const metadata: Metadata = { title: "ימי צום וזיכרון", description, openGraph: { title: "ימי צום וזיכרון", description, images: [ogPage("/holidays/fasts")] } };

export default function FastsPage() {
  const today = todayIso();
  const list = FASTS.map((f) => ({ f, day: nextFast(f.id, today) })).sort((a, b) => a.day.getTime() - b.day.getTime());
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/holidays", label: "חגים ומועדים" }, { label: "ימי צום" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">ימי צום וזיכרון</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">ארבעה צומות על החורבן, ותענית אסתר. יום הכיפורים נמצא בדף משלו.</p>
      <ul className="mt-6" data-fasts>{list.map(({ f, day }) => (
        <li key={f.id} className="border-b border-line py-8"><h2 className="font-serif text-3xl font-bold">{f.he}</h2><p className="mt-1 text-muted">{hebrewDate(day)}, {gregDate(day)}. {inDays(daysTo(day, today))}</p><p className="mt-3 text-lg leading-relaxed">{f.x}</p><p className="mt-2 text-lg"><b>לחשוב:</b> {f.q}</p><p className="flex flex-wrap gap-x-8">{f.src.map((r) => <Link key={r} href={studyHref(r)} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{heRefFromUrl(r)}</Link>)}</p></li>
      ))}</ul>
      <section className="mt-10 rounded-2xl border border-line bg-surface p-6" aria-labelledby="f-h"><h2 id="f-h" className="font-serif text-2xl font-bold">לפני הצום</h2><p className="mt-2 text-lg leading-relaxed">ארבעת הצומות הקלים מתחילים בעלות השחר ונגמרים בצאת הכוכבים. תשעה באב מתחיל בשקיעה של הערב הקודם. חולה, הרה, מניקה או מי שחושש לבריאותו שואל רופא ורב לפני הצום.</p><p className="mt-2 flex flex-wrap gap-x-8"><Link href="/machzor/selichot" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">סליחות</Link><Link href="/holidays/yom-kippur" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">יום הכיפורים</Link></p></section>
    </main>
  );
}
