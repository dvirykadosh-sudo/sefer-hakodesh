import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import TopHead from "@/components/ui/TopHead";
import KnowList from "@/components/words/KnowList";

const description = "תשובה קצרה, מה כן, מה לא, ומנהגי העדות. ובסוף: שואלים רב.";
export const metadata: Metadata = { title: "מתי מותר?", description, openGraph: { title: "מתי מותר?", description, images: [ogPage("/when")] } };
export const dynamic = "force-static";
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="מתי מותר?" d={description} scene="two-ways" /><KnowList kind="when" label="חיפוש שאלה" unit="שאלות" /><p className="mt-8 max-w-2xl leading-relaxed text-muted">הסיכומים קצרים ונכתבו לאתר. המקורות נלקחו מן הספרים שבאתר. להלכה למעשה שואלים רב.</p></main>;
}
