import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { countOf } from "@/lib/count";
import { toHebrewNumeral } from "@/lib/refs";
import { byLetters, slugOf } from "@/lib/mishnah-local";

const description = "פרקי משנה שמתחילים באותיות השם, ללימוד לעילוי נשמה.";
export const metadata: Metadata = { title: "משניות לפי אותיות השם", description, openGraph: { title: "משניות לפי אותיות השם", description, images: [ogPage("/mishnah/name")] }, robots: { index: true } };
export default async function NamePage({ searchParams }: { searchParams: Promise<{ n?: string }> }) {
  const n = ((await searchParams).n ?? "").slice(0, 60), l = n ? byLetters(n) : [], soul = byLetters("נשמה");
  const List = ({ l }: { l: ReturnType<typeof byLetters> }) => <ol className="mt-3 divide-y divide-line">{l.map((x, i) => <li key={i}><Link href={`/study/${slugOf(x.x.b)}.${x.x.c}`} className="grid grid-cols-[3.5rem_1fr] items-center gap-3 py-4 hover:text-accent"><span className="font-serif text-5xl font-bold text-gold">{x.letter}</span><span><b className="block font-serif text-xl">{x.x.b.he.replace(/^משנה /, "")}, פרק {toHebrewNumeral(x.x.c)}</b><span className="text-lg text-muted">{x.x.t.replace(/<[^>]*>/g, "").split(" ").slice(0, 7).join(" ")}… {countOf(x.n, "משניות")}</span></span></Link></li>)}</ol>;
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <TopHead t="משניות לפי אותיות השם" d={description} scene="nightfall" up={{ href: "/mishnah", label: "המשנה" }} />
      <form action="/mishnah/name" className="no-print mt-8 flex flex-wrap items-end gap-3"><label className="grow text-lg">השם<input name="n" defaultValue={n} required maxLength={60} placeholder="למשל: אברהם בן שרה" className="mt-1 block min-h-14 w-full rounded-lg border border-line bg-surface px-4 text-xl" /></label><button className="press min-h-14 rounded-lg bg-accent px-8 text-lg font-bold text-bg">הצגת הפרקים</button></form>
      {l.length > 0 && <section className="mt-10" data-name-list={l.length}><h2 className="font-serif text-3xl font-bold">{n}</h2><List l={l} /><h2 className="mt-12 font-serif text-3xl font-bold">אותיות ״נשמה״</h2><p className="mt-1 text-muted">רבים מוסיפים גם אותן.</p><List l={soul} /></section>}
      {n && !l.length && <p className="mt-8 text-lg" role="status">כתבו שם באותיות עבריות.</p>}
      <p className="mt-10 leading-relaxed text-muted">לכל אות נבחר פרק קצר שמתחיל בה, ולאות שחוזרת נבחר פרק אחר. אפשר להחליף בכל פרק שמתחיל באותה אות.</p>
    </main>
  );
}
