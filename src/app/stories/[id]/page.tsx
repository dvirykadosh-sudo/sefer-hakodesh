import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Listen from "@/components/school/Listen";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { heRefFromUrl, studyHref } from "@/lib/refs";
import { getStory, STORIES, storyHref, storyRef } from "@/lib/stories";
import { hebNumeral } from "@/lib/story-labels";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => STORIES.map((s) => ({ id: s.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getStory((await params).id);
  return s ? { title: s.t, description: s.hal, openGraph: { title: s.t, description: s.hal, images: [ogPage("/stories")] } } : {};
}
const H = "font-serif text-2xl font-bold sm:text-3xl";

export default async function StoryPage({ params }: Props) {
  const s = getStory((await params).id);
  if (!s) notFound();
  const i = STORIES.indexOf(s);
  const prev = STORIES[i - 1], next = STORIES[i + 1];
  return (
    <main className="mx-auto max-w-3xl px-4 py-8" data-story={s.id}>
      <div className="no-print"><Breadcrumbs items={[{ href: "/stories", label: "סיפור והלכה" }, { label: s.t }]} /></div>
      <div className="mt-8">
        <p className="text-muted">{storyRef(s)}</p>
        <h1 className="mt-2 font-serif text-4xl font-bold leading-tight sm:text-6xl">{s.t}</h1>
      </div>
      <Listen target="[data-story]" />
      <p className="mt-6 text-xl leading-relaxed">{s.tale}</p>
      <section className="mt-12" aria-labelledby="s-v">
        <h2 id="s-v" className={H}>הפסוקים</h2>
        <div className="text-source mt-4 text-2xl border-s-2 border-accent ps-5">
          {s.vs.map(([c, v, x]) => <p key={`${c}.${v}`}><span className="me-2 text-sm text-muted">{hebNumeral(v)}</span>{x}</p>)}
        </div>
        <Link href={storyHref(s)} className="no-print mt-3 inline-flex min-h-11 items-center text-accent underline underline-offset-4">הפסוקים עם המפרשים</Link>
      </section>
      <section className="mt-12" aria-labelledby="s-g">
        <h2 id="s-g" className={H}>מה למדו מכאן בגמרא</h2>
        <blockquote className="text-source mt-4 text-2xl">{s.g}</blockquote>
        <p className="mt-2 text-sm text-muted"><Link href={studyHref(s.gr)} className="text-accent underline underline-offset-4">{heRefFromUrl(s.gr)}</Link></p>
        <p className="mt-5 text-lg leading-relaxed">{s.learn}</p>
      </section>
      <section className="mt-12 rounded-2xl border border-accent bg-surface p-6 sm:p-8" aria-labelledby="s-h">
        <h2 id="s-h" className={H}>ההלכה</h2>
        <p className="mt-3 font-serif text-xl font-semibold leading-relaxed sm:text-2xl">{s.hal}</p>
        {s.c && s.cr && <><blockquote className="mt-5 font-serif text-lg leading-loose text-muted">{s.c}</blockquote><p className="mt-1 text-sm"><Link href={studyHref(s.cr)} className="text-accent underline underline-offset-4">{heRefFromUrl(s.cr)}</Link></p></>}
        <p className="mt-4 text-sm text-muted">הדברים מובאים ללימוד. במעשה שואלים רב.</p>
      </section>
      <section className="mt-12" aria-labelledby="s-q">
        <h2 id="s-q" className={H}>לדיון</h2>
        <ol className="mt-4 list-decimal space-y-3 ps-6 text-lg leading-relaxed">{s.q.map((q) => <li key={q}>{q}</li>)}</ol>
      </section>
      <div className="no-print mt-12 flex flex-wrap gap-3">
        <Link href={`/stories/random?not=${s.id}`} prefetch={false} className="press inline-flex min-h-12 items-center rounded-lg bg-accent px-6 font-semibold text-bg">הגרלת סיפור אחר</Link>
        <Link href={`/stories/${s.id}/slides`} className="press inline-flex min-h-12 items-center rounded-lg border border-line px-6 font-semibold hover:border-accent">מצגת לכיתה</Link>
        <Link href={`/stories/${s.id}/lesson`} className="press inline-flex min-h-12 items-center rounded-lg border border-line px-6 font-semibold hover:border-accent">מערך שיעור</Link>
        <PrintButton label="הדפסה לכיתה או לשולחן" />
      </div>
      <nav aria-label="סיפורים סמוכים" className="no-print mt-14 flex justify-between gap-6 border-t border-line pt-6 font-serif text-lg font-bold">
        {prev ? <Link href={`/stories/${prev.id}`} className="py-2 hover:text-accent">→ {prev.t}</Link> : <span />}
        {next ? <Link href={`/stories/${next.id}`} className="py-2 text-end hover:text-accent">{next.t} ←</Link> : <span />}
      </nav>
    </main>
  );
}
