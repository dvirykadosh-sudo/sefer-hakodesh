import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Slides, { type Slide } from "@/components/school/Slides";
import { heRefFromUrl } from "@/lib/refs";
import { getStory, STORIES, storyRef } from "@/lib/stories";
import { hebNumeral } from "@/lib/story-labels";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => STORIES.map((s) => ({ id: s.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getStory((await params).id);
  return s ? { title: `מצגת: ${s.t}`, robots: { index: false } } : {};
}

export default async function SlidesPage({ params }: Props) {
  const s = getStory((await params).id);
  if (!s) notFound();
  const slides: Slide[] = [
    { k: "title", h: storyRef(s), x: s.t },
    { k: "text", h: "שאלת פתיחה", x: s.q[0] },
    { k: "text", h: "הסיפור", x: s.tale },
    ...s.vs.map(([c, v, x]): Slide => ({ k: "verse", h: `פרק ${hebNumeral(c)}, פסוק ${hebNumeral(v)}`, x })),
    { k: "verse", h: heRefFromUrl(s.gr), x: s.g },
    { k: "text", h: "מה למדו מכאן", x: s.learn },
    { k: "hide", h: "מה ההלכה? חושבים לפני שמגלים", x: s.hal },
    ...s.q.slice(1).map((x): Slide => ({ k: "text", h: "לדיון", x })),
  ];
  return <Slides slides={slides} back={`/stories/${s.id}`} title={s.t} />;
}
