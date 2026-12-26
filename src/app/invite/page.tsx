import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Invite from "@/components/tools/Invite";

const description = "הזמנות, מודעות ושלטים מעוצבים: סיום מסכת, חנוכת בית, הכנסת ספר תורה, שיעור וזמני תפילה.";
export const metadata: Metadata = { title: "בית הדפוס", description, openGraph: { title: "בית הדפוס", description, images: [ogPage("/invite")] } };
export default function Page() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ href: "/siyum", label: "סיום" }, { label: "בית הדפוס" }]} />
        <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">בית הדפוס</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">בוחרים סוג, כותבים את הפרטים ומורידים תמונה או מדפיסים. הכול נוצר במכשיר שלכם ולא נשלח.</p></div>
      <Invite />
    </main>
  );
}
