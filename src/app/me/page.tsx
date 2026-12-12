import type { Metadata } from "next";
import MeClient from "@/components/progress/MeClient";

export const metadata: Metadata = { title: "הלימוד שלי", description: "רצף לימוד, סטטיסטיקה, תוכניות, סיומים והערות — הכל במקום אחד." };

export default function MePage() {
  return <MeClient />;
}
