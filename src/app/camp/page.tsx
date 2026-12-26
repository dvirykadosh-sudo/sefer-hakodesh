import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Camp from "@/components/school/Camp";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageScene from "@/components/ui/PageScene";
import { passage } from "@/lib/tanakh-sets";

const description = "ארבעת הדגלים סביב המשכן, מי חנה בכל רוח, כמה היו בכל שבט וסדר המסע, לפי ספר במדבר.";
export const metadata: Metadata = { title: "מחנה ישראל", description, openGraph: { title: "מחנה ישראל", description, images: [ogPage("/camp")] } };
export default function CampPage() {
  const R: Record<string, [number, number, number]> = { e: [2, 3, 9], s: [2, 10, 16], w: [2, 18, 24], n: [2, 25, 31], le: [3, 38, 38], ls: [3, 27, 29], lw: [3, 21, 23], ln: [3, 33, 35], m: [2, 17, 17] };
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <PageScene name="tents" />
      <Breadcrumbs items={[{ href: "/maps", label: "מפות" }, { label: "מחנה ישראל" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">מחנה ישראל</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">המשכן באמצע, הלוויים סביבו, ושנים עשר השבטים בארבעה דגלים. לוחצים על רוח או על שבט.</p>
      <Camp text={Object.fromEntries(Object.entries(R).map(([k, [c, a, b]]) => [k, passage("Numbers", c, a, b)]))} />
    </main>
  );
}
