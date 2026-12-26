import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LessonPlan from "@/components/school/LessonPlan";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { heRefFromUrl } from "@/lib/refs";
import { getStory, STORIES, storyRef } from "@/lib/stories";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => STORIES.map((s) => ({ id: s.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getStory((await params).id);
  return s ? { title: `מערך שיעור: ${s.t}`, description: `מערך שיעור מוכן להדפסה: ${s.t}`, openGraph: { title: `מערך שיעור: ${s.t}`, images: [ogPage("/stories")] } } : {};
}

export default async function LessonPage({ params }: Props) {
  const s = getStory((await params).id);
  if (!s) notFound();
  return (
    <main className="mx-auto max-w-4xl px-4 py-8" id="teach">
      <div className="no-print">
        <Breadcrumbs items={[{ href: "/stories", label: "סיפור והלכה" }, { href: `/stories/${s.id}`, label: s.t }, { label: "מערך שיעור" }]} />
        <h1 className="mt-6 font-serif text-4xl font-bold sm:text-6xl">מערך שיעור</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">בוחרים את אורך השיעור. לוחצים על כל קטע כדי לשנות אותו לפני ההדפסה.</p>
      </div>
      <LessonPlan id={s.id} t={s.t} refHe={storyRef(s)} tale={s.tale} g={s.g} gr={heRefFromUrl(s.gr)} learn={s.learn} hal={s.hal} q={s.q} verses={s.vs.map((v) => v[2])} />
    </main>
  );
}
