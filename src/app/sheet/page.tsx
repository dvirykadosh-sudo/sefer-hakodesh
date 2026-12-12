import type { Metadata } from "next";
import SheetClient from "@/components/sheet/SheetClient";

export const metadata: Metadata = {
  title: "דף מקורות",
  description: "בונים דף מקורות מהפסוקים, המשניות, הסוגיות והמפרשים — מסדרים, מוסיפים הערות, מדפיסים ומשתפים בקישור.",
};

export default function SheetPage() {
  return <SheetClient />;
}
