import { ogPage } from "@/lib/og";
import PageScene from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Link from "next/link";
import { PSALM_SETS } from "@/lib/tanakh-sets";
import PsalmBooks from "@/components/school/PsalmBooks";
import NamePsalm from "@/components/school/NamePsalm";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

const description = "חמשת ספרי התהילים, המזמורים של היום, ותהילים לפי אותיות השם, לרפואת חולה או לעילוי נשמה. השם נשאר במכשיר שלכם.";
export const metadata: Metadata = { title: "תהילים", description, openGraph: { title: "תהילים", description, images: [ogPage("/tehillim")] } };

export const dynamic = "force-dynamic";
export default function TehillimPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <PageScene name="spring" y="60%" />
      <div className="no-print"><Breadcrumbs items={[{ label: "תהילים" }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">תהילים</h1>
      <div className="no-print"><PsalmBooks />
        <section className="mt-16" aria-labelledby="ps-t"><h2 id="ps-t" className="font-serif text-4xl font-bold">לפי נושא</h2><p className="mt-2 text-lg text-muted">בחרנו את המזמורים לפי תוכנם. אפשר לומר כל מזמור בכל עת.</p>
          <ul className="mt-4 grid gap-x-10 sm:grid-cols-2">{PSALM_SETS.map((s) => <li key={s.id} className="border-b border-line"><Link href={`/tehillim/read?s=${s.id}`} className="block py-4 hover:text-accent"><b className="font-serif text-2xl">{s.t}</b><span className="block text-muted">{s.s}. {s.p.length} מזמורים</span></Link></li>)}</ul>
          <p className="mt-6"><Link href="/tehillim/share" className="press inline-flex min-h-12 items-center rounded-lg border border-line bg-surface px-6 text-lg font-semibold hover:border-accent">חלוקת כל הספר בין משתתפים</Link></p></section></div>
      <h2 id="name" className="mt-16 font-serif text-4xl font-bold">תהילים לפי שם</h2>
      <p className="no-print mt-4 max-w-2xl text-lg leading-relaxed text-muted">במזמור קי״ט יש שמונה פסוקים לכל אות. נוהגים לומר את הפסוקים לפי אותיות השם. השם לא נשמר ולא נשלח.</p>
      <NamePsalm />
      <p className="no-print mt-10"><Link href="/hilulot" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">הילולות צדיקים</Link></p>
    <p className="no-print mt-10"><a href="/tehillim/parts" className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">מבנה המזמורים: מה יש בכל מזמור</a></p></main>
  );
}
