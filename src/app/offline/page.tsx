import type { Metadata } from "next";
import OfflineClient from "@/components/pwa/OfflineClient";

export const metadata: Metadata = { title: "בלי רשת", description: "דפים שנשמרו לקריאה בלי חיבור לאינטרנט." };

export default function OfflinePage() {
  return <OfflineClient />;
}
