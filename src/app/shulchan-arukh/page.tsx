import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import SaTopics from "@/components/school/SaTopics";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

const description = "כל השולחן ערוך לפי נושאים. מוצאים הלכה גם בלי לדעת את הסימן, ומסמנים מה למדתם.";
export const metadata: Metadata = { title: "ארון ההלכה", description, openGraph: { title: "ארון ההלכה", description, images: [ogPage("/shulchan-arukh")] } };

export default function Page() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ label: "ארון ההלכה" }]} /></div>
      <h1 className="no-print mt-6 font-serif text-5xl font-bold sm:text-7xl">ארון ההלכה</h1>
      <p className="no-print mt-4 max-w-2xl text-lg leading-relaxed text-muted">כל השולחן ערוך לפי נושאים. מוצאים הלכה גם בלי לדעת את הסימן, ומסמנים מה למדתם.</p>
      <SaTopics />
    </main>
  );
}
