import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import OpenQuestions from "@/components/progress/OpenQuestions";
import MeClient from "@/components/progress/MeClient";

export const metadata: Metadata = { title: "הלימוד שלי", description: "רצף לימוד, סטטיסטיקה, תוכניות, סיומים והערות — הכול במקום אחד." };

export default function MePage() {
  return <>
      <div className="no-print mx-auto max-w-6xl px-4 pt-6">
        <Breadcrumbs items={[{ label: "הלימוד שלי" }]} />
        <div className="mt-6"><OpenQuestions /></div>
      </div>
      <MeClient />
    </>;
}
