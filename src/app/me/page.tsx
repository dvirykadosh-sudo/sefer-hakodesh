import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Link from "next/link";
import ForgottenBook from "@/components/progress/ForgottenBook";
import OpenQuestions from "@/components/progress/OpenQuestions";
import { EMBLEMS } from "@/lib/emblems";
import MeClient from "@/components/progress/MeClient";

export const metadata: Metadata = { openGraph: { images: [ogPage("/me")] }, title: "הלימוד שלי", description: "רצף לימוד, סטטיסטיקה, תוכניות, סיומים והערות — הכול במקום אחד." };

export default function MePage() {
  return <>
      <div className="no-print mx-auto max-w-6xl px-4 pt-6">
        <Breadcrumbs items={[{ label: "הלימוד שלי" }]} />
        <div className="mt-6"><ForgottenBook /><OpenQuestions /><p className="mb-6 flex flex-wrap gap-x-8 text-lg">{[["/me/notes", "ההערות והציטוטים שלי"], ["/me/board", "הלוח שלי"], ["/plans/map", "מפת השבילים"], ["/pace", "קצב לסיום"], ["/flashcards", "כרטיסיות"], ["/find", "מה ללמוד עכשיו"]].map(([u, t]) => <Link key={u} href={u} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{t}</Link>)}</p></div>
      </div>
      <MeClient art={EMBLEMS} />
    </>;
}
