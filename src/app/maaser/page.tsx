import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Maaser from "@/components/tools/Maaser";

const description = "מחשבון ורישום של מעשר כספים, חודש אחר חודש.";
export const metadata: Metadata = { title: "מעשר כספים", description, openGraph: { title: "מעשר כספים", description, images: [ogPage("/maaser")] } };
export default function Page() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ href: "/shulchan-arukh", label: "ארון ההלכה" }, { label: "מעשר כספים" }]} />
        <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">מעשר כספים</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">רושמים הכנסות ונתינות, ורואים כמה נשאר לתת. הרישום נשמר רק במכשיר הזה.</p></div>
      <Maaser />
    </main>
  );
}
