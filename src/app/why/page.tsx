import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import TopHead from "@/components/ui/TopHead";
import KnowList from "@/components/words/KnowList";

const description = "מאתיים שאלות על מנהגים ומצוות, תשובה קצרה, והמקור.";
export const metadata: Metadata = { title: "למה עושים כך?", description, openGraph: { title: "למה עושים כך?", description, images: [ogPage("/why")] } };
export const dynamic = "force-static";
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="למה עושים כך?" d={description} scene="light-book" /><KnowList kind="why" label="חיפוש מנהג" unit="שאלות" /><p className="mt-8 max-w-2xl leading-relaxed text-muted">הסיכומים קצרים ונכתבו לאתר. המקורות נלקחו מן הספרים שבאתר. להלכה למעשה שואלים רב.</p></main>;
}
