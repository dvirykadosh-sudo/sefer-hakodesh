import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { HUNDRED } from "@/data/hundred";

const description = "לא יודעים מה לשאול? כאן מאה שאלות. לוחצים, ומקבלים תשובה עם מקור.";
export const metadata: Metadata = { title: "מאה שאלות לפתיחה", description, openGraph: { title: "מאה שאלות לפתיחה", description, images: [ogPage("/ask/hundred")] } };
export const dynamic = "force-static";
export default function Page() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="מאה שאלות לפתיחה" d={description} scene="dawn-window" up={{ href: "/ask", label: "שאל" }} />
      {HUNDRED.map(([h, l]) => <section key={h} className="mt-10"><h2 className="font-serif text-4xl font-bold">{h}</h2><ul className="mt-2 grid gap-x-8 sm:grid-cols-2">{l.map((q) => <li key={q} className="border-b border-line"><Link href={`/ask?q=${encodeURIComponent(q)}`} className="flex min-h-12 items-center text-lg hover:underline">{q}</Link></li>)}</ul></section>)}
    </main>
  );
}
