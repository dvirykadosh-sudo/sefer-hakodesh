import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import SiteStatus from "@/components/tools/SiteStatus";
import TopHead from "@/components/ui/TopHead";

const description = "בדיקה חיה של האתר ושל הדפדפן שלכם, ודיווח על תקלה.";
export const metadata: Metadata = { title: "מצב האתר", description, openGraph: { title: "מצב האתר", description, images: [ogPage("/status")] } };
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="מצב האתר" d={description} /><SiteStatus /></main>;
}
