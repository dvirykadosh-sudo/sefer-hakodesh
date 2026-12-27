import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import TopHead from "@/components/ui/TopHead";
import KnowList from "@/components/words/KnowList";

const description = "מה התורה מבקשת בבית, בדרך, בעבודה, בכסף ובין אנשים.";
export const metadata: Metadata = { title: "מצוות לפי המצב", description, openGraph: { title: "מצוות לפי המצב", description, images: [ogPage("/situations")] } };
export const dynamic = "force-static";
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="מצוות לפי המצב" d={description} scene="path" /><KnowList kind="do" label="חיפוש מצווה" unit="מצוות" /><p className="mt-8 max-w-2xl leading-relaxed text-muted">הסיכומים קצרים ונכתבו לאתר. המקורות נלקחו מן הספרים שבאתר. להלכה למעשה שואלים רב.</p></main>;
}
