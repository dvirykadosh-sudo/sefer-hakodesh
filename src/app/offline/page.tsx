import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import OfflineClient from "@/components/pwa/OfflineClient";

export const metadata: Metadata = { title: "בלי רשת", description: "דפים שנשמרו לקריאה בלי חיבור לאינטרנט." };

export default function OfflinePage() {
  return (
    <>
      <div className="mx-auto max-w-4xl px-4 pt-6"><Breadcrumbs items={[{ label: "בלי רשת" }]} /></div>
      <OfflineClient />
    </>
  );
}
