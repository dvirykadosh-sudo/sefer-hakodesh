import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import PsalmShare from "@/components/tools/PsalmShare";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { localBook } from "@/lib/tanakh-local";

const description = "מחלקים את ספר התהילים בין משתתפים, כל אחד מקבל קישור לחלק שלו.";
export const metadata: Metadata = { title: "חלוקת תהילים", description, openGraph: { title: "חלוקת תהילים", description, images: [ogPage("/tehillim/share")] } };
export default function SharePage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/tehillim", label: "תהילים" }, { label: "חלוקה בין משתתפים" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">מסיימים תהילים יחד</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">כותבים שמות, שורה לכל אחד. הספר מתחלק לחלקים קרובים באורכם, ולכל חלק יש קישור. השמות נשארים אצלכם ואינם בקישור.</p>
      <PsalmShare len={(localBook("Psalms") ?? []).map((c) => c.length)} />
    </main>
  );
}
