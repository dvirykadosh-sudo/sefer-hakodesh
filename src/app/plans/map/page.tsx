import type { Metadata } from "next";
import { TrailMap } from "@/components/progress/MePlus";
import TopHead from "@/components/ui/TopHead";

const description = "חמישה שבילים שעוברים מספר לספר. תחנה שכבר למדתם בה נצבעת.";
export const metadata: Metadata = { title: "מפת השבילים", description, openGraph: { title: "מפת השבילים", description } };
export default function Page() {
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="מפת השבילים" d={description} up={{ href: "/plans", label: "תוכניות לימוד" }} /><div className="mt-6"><TrailMap /></div></main>;
}
