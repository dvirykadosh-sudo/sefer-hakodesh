import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import WeeklyInvite from "@/components/tools/WeeklyInvite";
import TopHead from "@/components/ui/TopHead";
const description = "קובעים יום ושעה, ומקבלים הזמנה מוכנה וקובץ ליומן שחוזר בכל שבוע.";
export const metadata: Metadata = { title: "חברותא קבועה", description, openGraph: { title: "חברותא קבועה", description, images: [ogPage("/kits/chavruta")] } };
export default function Page() { return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="חברותא קבועה" d={description} up={{ href: "/kits", label: "ערכות לקהילה" }} /><WeeklyInvite /></main>; }
