import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Grid, Resume } from "@/components/musar/Done";
import TopHead from "@/components/ui/TopHead";
import { COURSES, lesson } from "@/lib/musar";
type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => COURSES.map((c) => ({ id: c.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { id } = await params, c = COURSES.find((x) => x.id === id); return c ? { title: c.t, description: c.d, openGraph: { title: c.t, description: c.d, images: [ogPage("/musar")] } } : {}; }
export default async function CoursePage({ params }: Props) {
  const { id } = await params, c = COURSES.find((x) => x.id === id); if (!c) notFound();
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t={c.t} d={c.d} up={{ href: "/musar", label: "מוסר ומחשבה" }} /><div className="mt-6"><Resume id={c.id} n={c.n} unit={c.unit} /></div><Grid id={c.id} n={c.n} names={Array.from({ length: c.n }, (_, i) => lesson(c.id, i + 1)!.t)} /></main>;
}
