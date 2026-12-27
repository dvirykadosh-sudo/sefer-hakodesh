import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import TopHead from "@/components/ui/TopHead";
import KnowList from "@/components/words/KnowList";

const description = "חמש מאות מושגים ביהדות: משפט אחד לכל מושג, והמקום שבו הוא כתוב.";
export const metadata: Metadata = { title: "מושגי יסוד", description, openGraph: { title: "מושגי יסוד", description, images: [ogPage("/concepts")] } };
export const dynamic = "force-static";
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="מושגי יסוד" d={description} scene="library" /><KnowList kind="concept" label="חיפוש מושג" unit="מושגים" /><p className="mt-8 max-w-2xl leading-relaxed text-muted">הסיכומים קצרים ונכתבו לאתר. המקורות נלקחו מן הספרים שבאתר. להלכה למעשה שואלים רב.</p></main>;
}
