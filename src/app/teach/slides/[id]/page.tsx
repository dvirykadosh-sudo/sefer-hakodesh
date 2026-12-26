import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Slides, { type Slide } from "@/components/school/Slides";
import { KID_SCENE } from "@/components/ui/PageScene";
import { kidTopic } from "@/lib/alon";
import { softName } from "@/lib/puzzles";
import { bookHe, hebNumeral } from "@/lib/story-labels";

type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = kidTopic((await params).id);
  return t ? { title: `מצגת: ${t.title}`, robots: { index: false } } : {};
}
/** שיעור על המסך: ציור הפרשה ברקע, ותשובות שנחשפות בלחיצה */
export default async function ParashaSlides({ params }: Props) {
  const t = kidTopic((await params).id);
  if (!t) notFound();
  const k = t.kid, slides: Slide[] = [
    { k: "title", h: "שיעור", x: t.title }, { k: "text", h: "הסיפור", x: k.a, art: k.mo }, { k: "text", h: "ומה קרה אחר כך", x: k.b },
    { k: "verse", h: `${bookHe(k.v[0])} ${hebNumeral(k.v[1])}, ${hebNumeral(k.v[2])}`, x: softName(k.v[3]) },
    { k: "text", h: "המילים שלנו", x: k.w.join("  ·  ") },
    ...k.q.map(([q, a]): Slide => ({ k: "hide", h: q, x: a })),
    { k: "text", h: "לחשוב ביחד", x: k.d }, { k: "text", h: "ומה עושים השבוע", x: k.m },
  ];
  return <Slides slides={slides} back={`/teach/lesson?p=${t.id}`} title={t.title} scene={KID_SCENE[t.id] ?? "light-book"} />;
}
