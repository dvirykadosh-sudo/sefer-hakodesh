import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import SheetClient from "@/components/sheet/SheetClient";

export const metadata: Metadata = { openGraph: { images: [ogPage("/sheet")] },
  title: "דף מקורות",
  description: "בונים דף מקורות מהפסוקים, המשניות, הסוגיות והמפרשים — מסדרים, מוסיפים הערות, מדפיסים ומשתפים בקישור.",
};

export default function SheetPage() {
  return <>
      <div className="no-print mx-auto max-w-4xl px-4 pt-6">
        <Breadcrumbs items={[{ label: "דף מקורות" }]} />
      </div>
      <SheetClient />
    </>;
}
