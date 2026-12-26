import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import TopHead from "@/components/ui/TopHead";
import { allMishnayot, dayMishnah, mishnahHe, mishnahHref } from "@/lib/mishnah-local";
import { stripHtml } from "@/lib/text-utils";

const description = "שתי משניות בכל יום, מברכות עד עוקצים. כולם באותו מקום.";
export const metadata: Metadata = { title: "שתי משניות ביום", description, openGraph: { title: "שתי משניות ביום", description, images: [ogPage("/mishnah/day")] } };
export default async function DayPage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  await connection();
  const q = (await searchParams).d, today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jerusalem" }), d = q && /^\d{4}-\d\d-\d\d$/.test(q) && !Number.isNaN(Date.parse(q)) ? q : today;
  const { at, list } = dayMishnah(d), total = allMishnayot().length, go = (n: number) => new Date(Date.parse(d) + n * 86_400_000).toISOString().slice(0, 10);
  const B = "press inline-flex min-h-12 items-center rounded-lg border border-line px-5 text-lg hover:border-accent";
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <TopHead t="שתי משניות ביום" d={description} scene="study-room" up={{ href: "/mishnah", label: "המשנה" }} />
      {list.map((x) => <article key={`${x.b.en}${x.c}${x.m}`} className="mt-10" data-day-mishnah><h2 className="font-serif text-3xl font-bold">{mishnahHe(x)}</h2><p className="mt-3 font-serif text-2xl leading-loose">{stripHtml(x.t)}</p><Link href={mishnahHref(x)} className="mt-2 inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">לפירוש רבי עובדיה מברטנורא ולשאר המפרשים</Link></article>)}
      <div className="mt-10 h-2 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={`${Math.round((at / total) * 100)} אחוז מהמשנה`}><div className="h-full bg-gold" style={{ width: `${(at / total) * 100}%` }} /></div>
      <p className="mt-2 text-muted">משנה {(at + 1).toLocaleString("he-IL")} מתוך {total.toLocaleString("he-IL")}.</p>
      <nav aria-label="ימים" className="mt-6 flex flex-wrap gap-3"><Link className={B} href={`/mishnah/day?d=${go(-1)}`}>ליום הקודם</Link>{d !== today && <Link className={B} href="/mishnah/day">להיום</Link>}<Link className={B} href={`/mishnah/day?d=${go(1)}`}>ליום הבא</Link></nav>
    </main>
  );
}
