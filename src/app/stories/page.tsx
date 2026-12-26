import { ogPage } from "@/lib/og";
import PageScene from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { todayIso } from "@/lib/halacha-days";
import { STORIES, storyOfDay, storyRef, TOPICS } from "@/lib/stories";

export const dynamic = "force-dynamic";
const description = "סיפורים מהתנ״ך וההלכה שחכמים למדו מהם: הפסוקים, הגמרא, הפסק ושאלות לדיון.";
export const metadata: Metadata = { title: "סיפור והלכה", description, openGraph: { title: "סיפור והלכה", description, images: [ogPage("/stories")] } };

export default async function StoriesPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams;
  const on = topic && TOPICS.includes(topic) ? topic : null;
  const today = storyOfDay(todayIso());
  const list = STORIES.filter((s) => !on || s.topic === on);
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <PageScene name="bedtime" y="60%" />
      <Breadcrumbs items={[{ label: "סיפור והלכה" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">סיפור והלכה</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">חכמים קראו את סיפורי התנ״ך ולמדו מהם איך לחיות. כאן מופיעים הסיפור, מה שהגמרא למדה ממנו, וההלכה שיצאה מכך.</p>
      <section className="mt-10 rounded-2xl border border-line bg-surface p-6 sm:p-10" aria-labelledby="st-today" data-story-today>
        <p className="text-muted">הסיפור של היום, {storyRef(today)}</p>
        <h2 id="st-today" className="mt-2 font-serif text-3xl font-bold sm:text-5xl">{today.t}</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed">{today.tale}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href={`/stories/${today.id}`} className="press inline-flex min-h-12 items-center rounded-lg bg-accent px-6 font-semibold text-bg">מה למדו מזה?</Link>
          <Link href="/stories/random" prefetch={false} className="press inline-flex min-h-12 items-center rounded-lg border border-line px-6 font-semibold hover:border-accent" data-story-draw>הגרלת סיפור</Link>
        </div>
      </section>
      <nav aria-label="סינון לפי נושא" className="mt-12 flex flex-wrap gap-x-5 gap-y-1">
        {[null, ...TOPICS].map((x) => <Link key={x ?? "all"} href={x ? `/stories?topic=${encodeURIComponent(x)}` : "/stories"} scroll={false} aria-current={x === on ? "page" : undefined} className={`inline-flex min-h-11 items-center ${x === on ? "font-bold text-accent underline underline-offset-8" : "text-muted hover:text-fg"}`}>{x ?? "הכול"}</Link>)}
      </nav>
      <ul className="mt-4 grid gap-x-12 md:grid-cols-2">
        {list.map((s) => (
          <li key={s.id} className="border-b border-line">
            <Link href={`/stories/${s.id}`} className="group block py-5">
              <span className="text-sm text-muted">{storyRef(s)}</span>
              <b className="mt-1 block font-serif text-2xl group-hover:text-accent">{s.t}</b>
              <span className="mt-1 block leading-relaxed text-muted">{s.hal}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
