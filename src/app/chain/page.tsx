import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { CHAIN } from "@/data/eras";
import { toHebrewNumeral } from "@/lib/refs";

const description = "ארבעים דורות של מסירה, ממשה רבנו ועד רב אשי, לפי הקדמת הרמב״ם למשנה תורה.";
export const metadata: Metadata = { title: "שלשלת הקבלה", description, openGraph: { title: "שלשלת הקבלה", description, images: [ogPage("/chain")] } };
const A = "inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4";
export default function ChainPage() {
  let n = 0;
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/timeline", label: "ציר הזמן" }, { label: "שלשלת הקבלה" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">שלשלת הקבלה</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{description} כל חוליה קיבלה מקודמתה.</p>
      {CHAIN.map(([t, l]) => <section key={t} className="mt-12" aria-label={t}><h2 className="font-serif text-3xl font-bold">{t}</h2><ol className="ch" start={n + 1}>{l.map((x) => { n++; return <li key={x} className="reveal"><i aria-hidden /><span><small>{toHebrewNumeral(n)}</small><b>{x}</b></span></li>; })}</ol></section>)}
      <p className="mt-10 text-lg leading-relaxed">אחרי חתימת התלמוד המשיכו הסבוראים, הגאונים, הראשונים והאחרונים.</p>
      <p className="mt-3 flex flex-wrap gap-x-8"><Link href="/study/Pirkei_Avot.1" className={A}>מסכת אבות, פרק א׳</Link><Link href="/sages" className={A}>החכמים</Link><Link href="/maps/yeshivot" className={A}>הישיבות על המפה</Link></p>
    </main>
  );
}
