import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ClassTools from "@/components/school/ClassTools";

const description = "גלגל הגרלה, שעון שיעור, לוח ניקוד וחלוקה לקבוצות, למסך הכיתה.";
export const metadata: Metadata = { title: "כלי כיתה", description, openGraph: { title: "כלי כיתה", description, images: [ogPage("/teach/class")] } };
export default function Page() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ href: "/teach", label: "למורים" }, { label: "כלי כיתה" }]} />
        <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">כלי כיתה</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">הגרלת תלמיד, שעון, ניקוד וקבוצות. השמות נשמרים רק במכשיר הזה.</p></div>
      <ClassTools />
    </main>
  );
}
