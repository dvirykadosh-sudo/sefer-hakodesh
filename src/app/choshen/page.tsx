import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { Choshen } from "@/components/play/games";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

const description = "שתים עשרה אבני החושן: השבט של כל אבן, צבע הדגל והסמל שלו לפי המדרש.";
export const metadata: Metadata = { title: "אבני החושן ודגלי השבטים", description, openGraph: { title: "אבני החושן ודגלי השבטים", description, images: [ogPage("/choshen")] } };
export default function ChoshenPage() {
  const A = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/gates/mishkan", label: "המשכן" }, { label: "אבני החושן" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">אבני החושן</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">ארבעה טורים של שלוש אבנים, ועל כל אבן שם של שבט. צבע דגלו של כל שבט היה כצבע האבן שלו.</p>
      <Choshen />
      <p className="mt-10 max-w-2xl leading-relaxed text-muted">שמות האבנים וסדרן מן הפסוקים. השבטים, הצבעים והסמלים לפי במדבר רבה. יש מפרשים שמסדרים את השבטים אחרת, וזיהוי האבנים בשמות של היום אינו ודאי. הצבעים בציור הם המחשה.</p>
      <p className="flex flex-wrap gap-x-8"><Link href="/study/Exodus.28.17" className={A}>הפסוקים בספר שמות</Link><Link href="/study/Bamidbar_Rabbah.2" className={A}>במדבר רבה, פרשה ב</Link></p>
    </main>
  );
}
