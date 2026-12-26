import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageScene from "@/components/ui/PageScene";
import FamilyDays from "@/components/calendar/FamilyDays";

const description = "ימי הולדת עבריים, אזכרות וימי נישואין של המשפחה, עם קובץ ליומן.";
export const metadata: Metadata = { title: "הלוח המשפחתי", description, openGraph: { title: "הלוח המשפחתי", description, images: [ogPage("/family-days")] } };
export default function Page() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <PageScene name="olive" />
      <div className="no-print"><Breadcrumbs items={[{ href: "/calendar", label: "לוח שנה וזמנים" }, { label: "הלוח המשפחתי" }]} />
        <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">הלוח המשפחתי</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">כותבים תאריך לועזי פעם אחת, ורואים את התאריך העברי בכל שנה. הרשימה נשמרת רק במכשיר הזה.</p></div>
      <FamilyDays />
    </main>
  );
}
