import { ogPage } from "@/lib/og";
import PageScene, { KID_SCENE, SCENE_Y } from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import KidsAsk from "@/components/school/KidsAsk";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import KidStory from "@/components/play/KidStory";
import { storyPages } from "@/lib/kid-words";
import { HOLIDAYS, kidTopic, parashot } from "@/lib/alon";
import { softName } from "@/lib/puzzles";
import { bookHe, hebNumeral } from "@/lib/story-labels";

type Props = { params: Promise<{ id: string }> };
const ids = () => [...parashot(), ...HOLIDAYS].map((p) => p.id);
export const dynamicParams = false;
export const generateStaticParams = () => ids().map((id) => ({ id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = kidTopic((await params).id);
  return t ? { title: `${t.title} לילדים`, description: t.kid.a, openGraph: { title: `${t.title} לילדים`, description: t.kid.a, images: [ogPage("/kids")] } } : {};
}

export default async function KidPage({ params }: Props) {
  const { id } = await params;
  const t = kidTopic(id);
  if (!t) notFound();
  const all = ids(), i = all.indexOf(id);
  const prev = i > 0 ? kidTopic(all[i - 1]) : null, next = i < all.length - 1 ? kidTopic(all[i + 1]) : null;
  const [b, c, v, x] = t.kid.v;
  return (
    <main className="mx-auto max-w-4xl px-4 py-8" data-kid={id}>
      {KID_SCENE[id] && <PageScene name={KID_SCENE[id]} y={SCENE_Y[KID_SCENE[id]] ?? "45%"} />}
      <Breadcrumbs items={[{ href: "/kids", label: "סיפורי התורה" }, { label: t.title }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">{t.title}</h1>
      <KidStory id={id} he={t.he} pages={storyPages(t.kid.a, t.kid.b, t.kid.mo)} next={next ? { id: next.id, he: next.he } : undefined} />
      <details className="mt-6"><summary className="inline-flex min-h-11 cursor-pointer items-center text-lg text-accent underline underline-offset-4">כל הסיפור בעמוד אחד</summary><div className="mt-3 space-y-5 font-serif text-2xl leading-relaxed sm:text-3xl sm:leading-relaxed"><p>{t.kid.a}</p><p>{t.kid.b}</p></div></details>
      <KidsAsk text={`${t.kid.a} ${t.kid.b}`} qa={t.kid.q} />
      <section className="mt-12 rounded-2xl border border-line bg-surface p-6 sm:p-8" aria-label="הפסוק והמשימה">
        <blockquote className="text-source text-2xl">{softName(x)}</blockquote>
        <p className="mt-1 text-muted">{bookHe(b)} {hebNumeral(c)}, {hebNumeral(v)}</p>
        <p className="mt-5 text-xl"><b>מה נעשה השבוע?</b> {t.kid.m}</p>
      </section>
      <p className="mt-8"><Link href={`/alon?g=4-6&p=${id}`} className="press inline-flex min-h-12 items-center rounded-lg border border-line px-6 font-semibold hover:border-accent">דף צביעה להדפסה</Link></p>
      <nav aria-label="סיפורים סמוכים" className="mt-12 flex justify-between gap-6 border-t border-line pt-6 font-serif text-xl font-bold">
        {prev ? <Link href={`/kids/${prev.id}`} className="py-2 hover:text-accent">→ {prev.he}</Link> : <span />}
        {next ? <Link href={`/kids/${next.id}`} className="py-2 hover:text-accent">{next.he} ←</Link> : <span />}
      </nav>
    </main>
  );
}
