import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { sets } from "@/lib/know-sets";
import { kitText } from "@/lib/kit-text";
const description = "רבי יעקב קרנץ, שהלך מעיר לעיר והסביר כל דבר במשל. שנים עשר משלים, והנמשל אחרי כל אחד.";
export const metadata: Metadata = { title: "משלי המגיד מדובנא", description, openGraph: { title: "משלי המגיד מדובנא", description, images: [ogPage("/stories/dubno")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  const l = sets("dubno"), groups = [...new Set(l.map((x) => x.g))];
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="משלי המגיד מדובנא" d={description} scene="olive" up={{ href: "/stories", label: "סיפורים" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">המשלים מסופרים כאן בקיצור ובלשון של היום. קוראים את המשל, עוצרים, ומנסים לנחש את הנמשל.</p>{groups.map((g) => <section key={g} className="mt-12"><h2 className="text-lg font-semibold text-muted">{g}</h2>{l.filter((x) => x.g === g).map(({ f: [t, m, n, r] }) => { const s = kitText(r); return <article key={t} className="border-t border-line py-6" data-mashal><h3 className="font-serif text-3xl font-bold">{t}</h3><p className="mt-2 max-w-2xl font-serif text-xl leading-loose">{m}</p><details className="mt-2"><summary className="inline-flex min-h-11 cursor-pointer items-center text-accent underline underline-offset-4">הנמשל</summary><p className="max-w-2xl text-xl leading-relaxed">{n}</p>{s && <p className="mt-2 max-w-2xl border-s-2 border-gold ps-4 font-serif text-xl leading-loose">{s.v[0].t} <Link href={s.href} className={LINK}>{s.he}</Link></p>}</details></article>; })}</section>)}</main>;
}
