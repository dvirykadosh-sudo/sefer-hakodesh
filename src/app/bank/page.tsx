import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import QuizBank from "@/components/play/QuizBank";
import TopHead from "@/components/ui/TopHead";
import { questionBank } from "@/lib/briefs";
import { TANAKH } from "@/lib/tanakh-local";
import { toHebrewNumeral } from "@/lib/refs";

const description = "שאלות על כל ספרי התנ״ך, בשלוש רמות. לכל תשובה יש פסוק.";
export const metadata: Metadata = { title: "מאגר שאלות בתנ״ך", description, openGraph: { title: "מאגר שאלות בתנ״ך", description, images: [ogPage("/bank")] } };
export default async function BankPage({ searchParams }: { searchParams: Promise<{ b?: string }> }) {
  const all = questionBank(), books = TANAKH.filter((b) => all[b.en]?.length), q = (await searchParams).b, cur = books.find((b) => b.en === q);
  const total = Object.values(all).reduce((n, l) => n + l.length, 0);
  const list = cur ? all[cur.en].map((x) => ({ ...x, href: `/study/${cur.en.replace(/ /g, "_")}.${x.c}.${x.v}`, he: `${cur.he} ${toHebrewNumeral(x.c)}, ${toHebrewNumeral(x.v)}` })) : null;
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t={cur ? `שאלות על ${cur.he}` : "מאגר שאלות בתנ״ך"} d={cur ? `${cur && all[cur.en].length} שאלות. חושבים, פותחים את התשובה ומסמנים.` : `${total.toLocaleString("he-IL")} ${description}`} scene="library-shelf" up={cur ? { href: "/bank", label: "מאגר השאלות" } : undefined} />
      {list ? <QuizBank key={cur!.en} list={list} name={cur!.he} /> : <ul className="mt-8 grid gap-x-10 sm:grid-cols-2" data-bank={total}>{books.map((b) => <li key={b.en}><Link href={`/bank?b=${encodeURIComponent(b.en)}`} className="flex min-h-14 items-center justify-between border-b border-line text-xl hover:text-accent"><b className="font-serif">{b.he}</b><span className="text-muted">{all[b.en].length} שאלות</span></Link></li>)}</ul>}
    </main>
  );
}
