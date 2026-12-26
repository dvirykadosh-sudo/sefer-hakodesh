import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import DvarWriter from "@/components/tools/DvarWriter";

const description = "כתיבת דבר תורה בחמישה שלבים: פסוק, שאלה, תשובות, רעיון ומה לוקחים הביתה.";
export const metadata: Metadata = { title: "לכתוב דבר תורה", description, openGraph: { title: "לכתוב דבר תורה", description, images: [ogPage("/dvar/write")] } };
export default function Page() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ href: "/dvar", label: "דבר תורה" }, { label: "לכתוב דבר תורה" }]} />
        <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">לכתוב דבר תורה</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">חמישה שלבים, מהפסוק ועד מה שלוקחים הביתה. הטיוטה נשמרת רק במכשיר הזה.</p></div>
      <DvarWriter />
    </main>
  );
}
