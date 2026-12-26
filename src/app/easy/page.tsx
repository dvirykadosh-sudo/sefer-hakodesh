import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import EasyMode from "@/components/ui/EasyMode";
const description = "דף פשוט עם שלושה כפתורים גדולים: תפילה, תהילים ופרשת השבוע.";
export const metadata: Metadata = { title: "דף פשוט, אותיות גדולות", description, openGraph: { title: "דף פשוט, אותיות גדולות", description, images: [ogPage("/easy")] } };
export default function EasyPage() {
  return <main className="mx-auto max-w-3xl px-4 py-10"><h1 className="text-center font-serif text-5xl font-bold sm:text-7xl">מה תרצו?</h1>
    <nav aria-label="בחירה" className="mt-8 grid gap-5">{[["/siddur", "להתפלל"], ["/tehillim", "תהילים"], ["/week", "פרשת השבוע"]].map(([u, t]) => <Link key={u} href={u} className="easy-btn">{t}</Link>)}<EasyMode /></nav></main>;
}
