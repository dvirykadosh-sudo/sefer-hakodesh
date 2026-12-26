import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import MyNotes from "@/components/tools/MyNotes";
import TopHead from "@/components/ui/TopHead";

const description = "כל מה שכתבתם וסימנתם, מסודר לפי ספר. נשמר במכשיר הזה בלבד.";
export const metadata: Metadata = { title: "ההערות והציטוטים שלי", description, openGraph: { title: "ההערות והציטוטים שלי", description, images: [ogPage("/me/notes")] } };
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="ההערות והציטוטים שלי" d={description} up={{ href: "/me", label: "הלימוד שלי" }} /><MyNotes /></main>;
}
