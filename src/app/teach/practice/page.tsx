import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Practice from "@/components/school/Practice";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { KID, parashot } from "@/lib/alon";
import { todayIso } from "@/lib/halacha-days";

export const dynamic = "force-dynamic";
const description = "הכנה למבחן בחומש: לוח חזרה עד יום המבחן, סיכום לכל פרשה ושאלות עם תשובות.";
export const metadata: Metadata = { title: "הכנה למבחן", description, openGraph: { title: "הכנה למבחן", description, images: [ogPage("/teach/practice")] } };

export default function PracticePage() {
  const list = parashot().map((p) => ({ id: p.id, he: p.he, book: p.book, s: `${KID[p.id].a} ${KID[p.id].b}`, q: KID[p.id].q, d: KID[p.id].d }));
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ href: "/learn", label: "לתלמידים" }, { label: "הכנה למבחן" }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">הכנה למבחן</h1>
      <p className="no-print mt-4 max-w-2xl text-lg leading-relaxed text-muted">בוחרים חומש ותאריך, ומקבלים מה לחזור בכל יום. היום האחרון נשאר לחזרה כללית.</p>
      <Practice list={list} today={todayIso()} />
    </main>
  );
}
