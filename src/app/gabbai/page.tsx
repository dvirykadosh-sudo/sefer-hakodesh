import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import GabbaiSheet from "@/components/calendar/GabbaiSheet";

const description = "דף שבועי לבית הכנסת: עליות לתורה, בעלי תפילה, זמנים, אזכרות והודעות, מוכן להדפסה.";
export const metadata: Metadata = { title: "דף לגבאי", description, openGraph: { title: "דף לגבאי", description, images: [ogPage("/gabbai")] } };
export default function Page() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ href: "/board", label: "לוח קיר" }, { label: "דף לגבאי" }]} />
        <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">דף לגבאי</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">ממלאים שמות ומדפיסים עמוד אחד לשבת. השמות נשמרים רק במכשיר הזה.</p></div>
      <GabbaiSheet />
    </main>
  );
}
