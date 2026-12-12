import type { Metadata } from "next";
import SiyumClient from "@/components/progress/SiyumClient";

export const metadata: Metadata = { title: "תעודת סיום", description: "תעודת סיום אישית לשיתוף ולהדפסה — הדרן עלך!" };

export default async function SiyumPage({ searchParams }: { searchParams: Promise<{ title?: string; detail?: string; at?: string }> }) {
  const sp = await searchParams;
  return <SiyumClient title={(sp.title ?? "").slice(0, 80)} detail={sp.detail?.slice(0, 80)} at={Number(sp.at) || undefined} />;
}
