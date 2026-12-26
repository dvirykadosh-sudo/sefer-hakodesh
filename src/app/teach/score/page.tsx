import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Score from "@/components/teach/Score";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
const description = "לוח תוצאות גדול למקרן, משתי קבוצות ועד שש. הניקוד נשמר גם אם סוגרים את הדף.";
export const metadata: Metadata = { title: "לוח תוצאות לכיתה", description, openGraph: { title: "לוח תוצאות לכיתה", description, images: [ogPage("/teach/score")] } };
export default function Page() {
  return <main className="mx-auto max-w-7xl px-4 py-8"><Breadcrumbs items={[{ href: "/teach", label: "למורים" }, { label: "לוח תוצאות" }]} /><h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">לוח תוצאות</h1><p className="mt-4 max-w-2xl text-lg text-muted">לוחצים על המספר ומוסיפים נקודה, או מקישים 1, 2, 3 במקלדת אחרי לחיצה על הלוח.</p><Score /></main>;
}
