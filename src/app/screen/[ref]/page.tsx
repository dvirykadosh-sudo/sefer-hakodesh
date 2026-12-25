import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BigScreen from "@/components/study/BigScreen";
import { getPageSegments } from "@/lib/sefaria";
import { heRefFromUrl, parseUrlRef, safeDecode } from "@/lib/refs";

type Props = { params: Promise<{ ref: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = parseUrlRef((await params).ref);
  return { title: `מסך גדול: ${p?.book ? heRefFromUrl(p.base) : "לימוד"}`, robots: { index: false } };
}

/** תצוגה לבית כנסת או לכיתה: קטע אחד בכל פעם, באותיות גדולות */
export default async function ScreenPage({ params }: Props) {
  const p = parseUrlRef((await params).ref);
  if (!p?.book) notFound();
  const segments = await getPageSegments(p.base).catch(() => []);
  return <BigScreen urlRef={p.base} heRef={heRefFromUrl(p.base)} start={Number(p.base === (await params).ref ? 1 : safeDecode((await params).ref).split(".").pop()) || 1} segments={segments.map((s) => ({ n: s.n, label: s.label, html: s.html }))} />;
}
