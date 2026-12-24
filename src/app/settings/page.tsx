import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import SettingsClient from "@/components/ui/SettingsClient";

export const metadata: Metadata = { title: "הגדרות תצוגה וקריאה", description: "גודל הממשק, צבע העיטורים, לילה אוטומטי, עיניים עייפות, ריווח אותיות, סרגל קריאה, שם ה׳ ועוד." };

export default function SettingsPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ label: "הגדרות" }]} />
      <h1 className="font-serif text-5xl font-bold sm:text-6xl">הגדרות</h1>
      <p className="mt-1 text-muted">נשמר רק בדפדפן הזה. רוב ההגדרות זמינות גם בכפתור Aא במסך הלימוד.</p>
      <SettingsClient />
    </main>
  );
}
