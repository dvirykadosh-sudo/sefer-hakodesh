import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import WorksMap from "@/components/world/WorksMap";

const description = "איפה נכתב כל ספר: מהגליל ומבבל, דרך ספרד, צרפת ומצרים, ועד צפת, פראג וראדין.";
export const metadata: Metadata = { title: "מסע הספרים", description, openGraph: { title: "מסע הספרים", description, images: [ogPage("/maps/works")] } };
export default function WorksPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/maps", label: "מפות" }, { label: "מסע הספרים" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">מסע הספרים</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{description} לוחצים ״הספר הבא״ והקו ממשיך.</p>
      <WorksMap />
      <p className="mt-6 text-muted">השנים והמקומות מקורבים. חיבורים שנכתבו במשך שנים רבות או בכמה ערים מסומנים במקום המרכזי.</p>
    </main>
  );
}
