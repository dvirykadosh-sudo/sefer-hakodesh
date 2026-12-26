import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Notebook from "@/components/school/Notebook";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

const description = "סיכומים, שאלות וציטוטים במקום אחד. הכול נשמר במכשיר שלכם, ואפשר להדפיס או להעתיק למורה.";
export const metadata: Metadata = { title: "מחברת התלמיד", description, openGraph: { title: "מחברת התלמיד", description, images: [ogPage("/notebook")] } };

export default function Page() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ label: "מחברת התלמיד" }]} /></div>
      <h1 className="no-print mt-6 font-serif text-5xl font-bold sm:text-7xl">מחברת התלמיד</h1>
      <p className="no-print mt-4 max-w-2xl text-lg leading-relaxed text-muted">סיכומים, שאלות וציטוטים במקום אחד. הכול נשמר במכשיר שלכם, ואפשר להדפיס או להעתיק למורה.</p>
      <Notebook />
    </main>
  );
}
