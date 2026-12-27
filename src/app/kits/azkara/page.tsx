import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import TopHead from "@/components/ui/TopHead";
import { AZKARA } from "@/data/kits";
const description = "כל השלבים, מן ההזמנה ועד הלימוד: מה מכינים, מה אומרים ומה עושים אחרי.";
export const metadata: Metadata = { title: "סדר אזכרה", description, openGraph: { title: "סדר אזכרה", description, images: [ogPage("/kits/azkara")] } };
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="סדר אזכרה" d={description} up={{ href: "/kits", label: "ערכות לקהילה" }} /><div className="mt-4"><PrintButton label="הדפסת הסדר" /></div>{AZKARA.map(([t, l, k], i) => <section key={t} className="mt-8 grid break-inside-avoid gap-4 border-t border-line pt-6 md:grid-cols-[14rem_1fr]"><h2 className="font-serif text-3xl font-bold"><span className="text-gold">{i + 1}. </span>{t}</h2><div><ul className="space-y-2 text-xl leading-relaxed">{l.map((x) => <li key={x}>{x}</li>)}</ul><p className="no-print mt-2 flex flex-wrap gap-x-6">{k.map(([h, x]) => <Link key={h} href={h} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{x}</Link>)}</p></div></section>)}<p className="mt-8 text-lg text-muted">המנהגים שונים בין עדות ומשפחות. בכל ספק שואלים את רב הקהילה.</p></main>;
}
