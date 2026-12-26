import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import StudyClock from "@/components/tools/StudyClock";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

const description = "שעון לימוד עם הפסקות, סיכום קצר אחרי כל פרק זמן, ורשימת השאלות שנשארו פתוחות.";
export const metadata: Metadata = { title: "שעון לימוד", description, openGraph: { title: "שעון לימוד", description, images: [ogPage("/timer")] } };
export default function TimerPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/me", label: "הלימוד שלי" }, { label: "שעון לימוד" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">שעון לימוד</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">לומדים, נחים, וכותבים משפט אחד. מה שנשאר לא מובן נשמר ברשימת השאלות, ורק במכשיר הזה.</p>
      <StudyClock />
    </main>
  );
}
