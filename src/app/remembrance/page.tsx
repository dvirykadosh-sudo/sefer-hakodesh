import { ogPage } from "@/lib/og";
import PageScene from "@/components/ui/PageScene";
import type { Metadata } from "next";
import MemorialCandle from "@/components/school/MemorialCandle";
import Remembrance from "@/components/school/Remembrance";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { todayIso } from "@/lib/halacha-days";

const description = "סדר אזכרה, קדיש, השכבה ואל מלא רחמים, ימי הזיכרון הבאים ומי שברך לחולה, עם השם בתוך הנוסח.";
export const metadata: Metadata = { title: "אזכרה ותפילה לחולה", description, openGraph: { title: "אזכרה ותפילה לחולה", description, images: [ogPage("/remembrance")] } };
export const dynamic = "force-dynamic";

export default function RemembrancePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <PageScene name="kotel" y="85%" />
      <Breadcrumbs items={[{ label: "אזכרה ותפילה לחולה" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-6xl">אזכרה ותפילה לחולה</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{description} השמות והתאריכים נשארים במכשיר.</p>
      <MemorialCandle />
      <Remembrance today={todayIso()} />
    </main>
  );
}
