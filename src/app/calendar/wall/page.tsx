import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import WallCalendar from "@/components/calendar/WallCalendar";

const description = "לוח שנה עברי מצויר להדפסה: עמוד וציור לכל חודש, עם הפרשות, החגים והימים של המשפחה.";
export const metadata: Metadata = { title: "לוח שנה לתלייה", description, openGraph: { title: "לוח שנה לתלייה", description, images: [ogPage("/calendar/wall")] } };
export default function Page() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ href: "/calendar", label: "לוח שנה" }, { label: "לוח שנה לתלייה" }]} />
        <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">לוח שנה לתלייה</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">עמוד לכל חודש, עם ציור, פרשות וחגים לפי ארץ ישראל. הימים שרשמתם בלוח המשפחתי נכנסים לבד.</p></div>
      <WallCalendar />
    </main>
  );
}
