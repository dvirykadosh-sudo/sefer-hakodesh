import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import WaitScreen from "@/components/school/WaitScreen";
import { CARD_SETS, cardVerse } from "@/lib/tanakh-sets";

const description = "מסך להקרנה לפני השיעור: פסוק, ציור וספירה לאחור.";
export const metadata: Metadata = { title: "מסך המתנה לשיעור", description, openGraph: { title: "מסך המתנה לשיעור", description, images: [ogPage("/teach/wait")] } };
export default function WaitPage() {
  const v = CARD_SETS.find((s) => s.id === "study")!.v.flatMap((x) => { const p = cardVerse(x); return p ? [{ he: p.he, t: p.verses[0].t }] : []; });
  return <main><WaitScreen verses={v} /></main>;
}
