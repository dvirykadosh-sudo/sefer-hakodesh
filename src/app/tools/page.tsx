import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Link from "next/link";
import LashonTools from "@/components/tools/LashonTools";

export const metadata: Metadata = { openGraph: { images: [ogPage("/tools")] },
  title: "כלי לשון — גימטריה, אתב״ש, תאריך עברי, ספירת העומר, זמני שבת וזמני היום",
  description: "מחשבון גימטריה (הכרחי, קטן, סידורי), אתב״ש ואלב״ם, תעתיק לטיני, ספירת מילים ואותיות, המרת תאריך עברי וספירת העומר.",
};

type Props = { searchParams: Promise<{ t?: string }> };

export default async function ToolsPage({ searchParams }: Props) {
  const { t } = await searchParams;
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ label: "כלי לשון" }]} />
      <h1 className="font-serif text-5xl font-bold sm:text-6xl">כלי לשון</h1>
      <p className="mt-1 text-muted">
        חישובים מקומיים בדפדפן, בלי רשת. לפירוש מילים — <Link href="/dictionary" className="font-semibold text-accent underline">המילון</Link>. לוח חודשי עם חגים — <Link href="/calendar" className="font-semibold text-accent underline">לוח השנה</Link>.
      </p>
      <LashonTools initialText={(t ?? "").slice(0, 200)} />
    </main>
  );
}
