import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import { Board } from "@/components/progress/MePlus";
import TopHead from "@/components/ui/TopHead";

const description = "ההערות שלכם כפתקים על לוח, והפסוקים שסימנתם בכוכב. גוררים ומסדרים כרצונכם. הכול נשמר במכשיר הזה.";
export const metadata: Metadata = { title: "הלוח שלי", description, openGraph: { title: "הלוח שלי", description, images: [ogPage("/me/board")] } };
export default function Page() {
  return <main className="mx-auto max-w-6xl px-4 py-8"><TopHead t="הלוח שלי" d={description} up={{ href: "/me", label: "הלימוד שלי" }} /><div className="mt-6"><Board /></div></main>;
}
