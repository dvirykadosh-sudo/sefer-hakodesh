import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import SiyumClient from "@/components/progress/SiyumClient";

export const metadata: Metadata = { openGraph: { images: [ogPage("/siyum")] }, title: "תעודת סיום", description: "תעודת סיום אישית לשיתוף ולהדפסה — הדרן עלך!" };

export default async function SiyumPage({ searchParams }: { searchParams: Promise<{ title?: string; detail?: string; at?: string }> }) {
  const sp = await searchParams;
  return (
    <>
      <div className="no-print mx-auto max-w-5xl px-4 pt-6"><Breadcrumbs items={[{ href: "/me", label: "הלימוד שלי" }, { label: "תעודת סיום" }]} /></div>
      <SiyumClient title={(sp.title ?? "").slice(0, 80)} detail={sp.detail?.slice(0, 80)} at={Number(sp.at) || undefined} />
    </>
  );
}
