import type { Metadata } from "next";
import SugyaDesk from "@/components/desk/SugyaDesk";
import { ogPage } from "@/lib/og";
import { parseUrlRef } from "@/lib/refs";

const description = "מניחים מקורות ככרטיסים על שולחן גדול, מחברים אותם בחוטים, מקרבים ומרחקים, ושומרים תמונה לשיעור.";
export const metadata: Metadata = { title: "שולחן סוגיה", description, openGraph: { title: "שולחן סוגיה", description, images: [ogPage("/desk")] } };
export default async function DeskPage({ searchParams }: { searchParams: Promise<{ add?: string }> }) {
  const { add } = await searchParams;
  return <SugyaDesk add={add && add.length < 120 && parseUrlRef(add)?.book ? add : undefined} />;
}
