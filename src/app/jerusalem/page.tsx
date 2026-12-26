import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import JerusalemLayers from "@/components/world/JerusalemLayers";

const description = "ירושלים בימי בית שני: עיר דוד, הר הבית, שלוש החומות והשילוח, ומעבר אל העיר העתיקה של היום.";
export const metadata: Metadata = { title: "ירושלים בשכבות", description, openGraph: { title: "ירושלים בשכבות", description, images: [ogPage("/jerusalem")] } };
const A = "inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4";
export default function JerusalemPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/maps", label: "מפות התנ״ך" }, { label: "ירושלים בשכבות" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">ירושלים בשכבות</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">מדליקים ומכבים שכבות, ומזיזים את הסרגל מבית שני אל היום.</p>
      <JerusalemLayers />
      <p className="mt-8 flex flex-wrap gap-x-8"><Link href="/models/mikdash" className={A}>בית המקדש בתלת־ממד</Link><Link href="/study/Mishnah_Middot.1" className={A}>משנה מידות</Link><Link href="/study/Mishnah_Sukkah.4.9" className={A}>שאיבת המים מן השילוח</Link></p>
    </main>
  );
}
