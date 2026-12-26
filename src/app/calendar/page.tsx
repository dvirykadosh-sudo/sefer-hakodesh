import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import CalendarClient from "@/components/calendar/CalendarClient";

export const metadata: Metadata = { openGraph: { images: [ogPage("/calendar")] },
  title: "לוח שנה עברי",
  description: "לוח חודשי עם תאריך עברי לכל יום, חגים ומועדים, וקישורים למקורות ולימוד היום.",
};

export default function CalendarPage() {
  return (
    <main id="main" className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs items={[{ label: "לוח שנה עברי" }]} />
      <h1 className="text-center font-serif text-5xl font-bold sm:text-6xl">לוח שנה עברי</h1>
      <p className="mt-2 text-center text-muted">כל יום עם התאריך העברי והמועדים (לפי לוח ארץ ישראל). בחרו יום לפרטים.</p>
      <CalendarClient />
    </main>
  );
}
