import { perRequest } from "@/lib/per-request";
import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import DisputeCards from "@/components/disputes/DisputeCards";
import { getAllDisputes } from "@/lib/disputes-server";

export const revalidate = 600;
export const metadata: Metadata = { openGraph: { images: [ogPage("/disputes/cards")] }, title: "כרטיסיות מחלוקות", description: "כרטיסיות זיכרון ממפת המחלוקות: השאלה בצד אחד, מי אמר מה בצד השני." };

export default async function CardsPage() {
  await perRequest();
  const all = await getAllDisputes();
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/disputes", label: "מפת המחלוקות" }, { label: "כרטיסיות" }]} />
      <h1 className="mt-3 font-serif text-5xl font-bold sm:text-6xl">כרטיסיות מחלוקות</h1>
      <p className="mt-1 text-muted">קראו את השאלה, נסו לזכור מי אומר מה — ואז הפכו את הכרטיס. ״ידעתי״ נשמר בדפדפן שלכם.</p>
      <DisputeCards disputes={all} />
    </main>
  );
}
