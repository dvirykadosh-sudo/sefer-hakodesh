import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { KITS } from "@/data/kits";
const description = "שיעורים מוכנים לרב, סדרות של עשרה מפגשים, ליל שבועות, שמחות, אבלות ואזכרה. הכול להדפסה.";
export const metadata: Metadata = { title: "ערכות לקהילה", description, openGraph: { title: "ערכות לקהילה", description, images: [ogPage("/kits")] } };
const MORE: [string, string, string][] = [["/kits/quarter", "רבע שעה בין מנחה לערבית", "שיעור מוכן לפי פרשת השבוע"], ["/kits/bulletin", "עלון לבית הכנסת", "שלושה אורכים: קצר, בינוני ומלא"], ["/kits/month", "ערכת החודש", "כל השבתות והחגים, זמנים ושיעורים, בקובץ אחד"], ["/kits/azkara", "סדר אזכרה", "מן ההזמנה ועד הלימוד"], ["/kits/newcomer", "פעם ראשונה בבית הכנסת", "חוברת קבלת פנים"], ["/kits/chavruta", "חברותא קבועה", "הזמנה וקובץ ליומן"], ["/tehillim/together", "חלוקת תהילים", "בזמן אמת, בקישור אחד"], ["/gabbai", "דף לגבאי", "עליות, זמנים והודעות"], ["/partners", "לאתר הקהילה", "פסוק יומי וזמני היום להטמעה"]];
export default function Page() {
  const row = (h: string, t: string, d: string) => <li key={h}><Link href={h} className="group block border-b border-line py-4"><b className="block font-serif text-2xl group-hover:text-accent">{t}</b><span className="text-lg text-muted">{d}</span></Link></li>;
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="ערכות לקהילה" d={description} /><ul className="mt-6">{MORE.map(([h, t, d]) => row(h, t, d))}</ul>{[...new Set(KITS.map((k) => k.g))].map((g) => <section key={g} className="mt-12"><h2 className="font-serif text-4xl font-bold">{g}</h2><ul className="mt-2">{KITS.filter((k) => k.g === g).map((k) => row(`/kits/${k.id}`, k.t, k.d))}</ul></section>)}</main>;
}
