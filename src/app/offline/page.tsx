import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import OfflineClient from "@/components/pwa/OfflineClient";
import { HOLIDAYS, parashot } from "@/lib/alon";
import { STORIES } from "@/lib/stories";

export const metadata: Metadata = { openGraph: { images: [ogPage("/offline")] }, title: "בלי רשת", description: "דפים שנשמרו לקריאה בלי חיבור לאינטרנט." };
const DAILY = ["weekday-shacharit", "weekday-mincha", "weekday-arvit", "post-meal-blessing", "al-hamihya", "blessings-on-enjoyments", "bedtime-shema"];
const SHABBAT = ["shabbat-candle-lighting", "kabbalat-shabbat", "shabbat-evening", "shabbat-shacharit", "daytime-meal", "shabbat-mincha", "third-meal", "havdalah"];

export default function OfflinePage() {
  const sid = (l: string[]) => l.map((x) => `/siddur/${x}`);
  const packs = [
    { he: "סידור ליום חול", x: "תפילות וברכות", pages: sid(DAILY) },
    { he: "סידור לשבת", x: "מהדלקת נרות ועד הבדלה", pages: sid(SHABBAT) },
    { he: "סיפור והלכה", x: "כל הסיפורים מהתנ״ך", pages: STORIES.map((s) => `/stories/${s.id}`) },
    { he: "חגים", x: "מאמר ושאלות לכל חג", pages: HOLIDAYS.map((h) => `/holidays/${h.id}`) },
    { he: "סיפורי הפרשות לילדים", x: "כל פרשות השנה", pages: parashot().map((p) => `/kids/${p.id}`) },
  ];
  return (
    <>
      <div className="mx-auto max-w-4xl px-4 pt-6"><Breadcrumbs items={[{ label: "בלי רשת" }]} /></div>
      <OfflineClient packs={packs} />
    </>
  );
}
