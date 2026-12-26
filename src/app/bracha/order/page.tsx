import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { PlateOrder } from "@/components/play/BrachaMore";
import TopHead from "@/components/ui/TopHead";
const description = "מסמנים מה יש בצלחת, ורואים על מה מברכים ראשון.";
export const metadata: Metadata = { title: "איזו ברכה קודם?", description, openGraph: { title: "איזו ברכה קודם?", description, images: [ogPage("/bracha/order")] } };
export default function PlateOrderPage() {
  return <main className="mx-auto max-w-6xl px-4 py-8"><TopHead t="איזו ברכה קודם?" d={description} up={{ href: "/bracha", label: "מה מברכים?" }} /><PlateOrder /><p className="mt-10 max-w-2xl leading-relaxed text-muted">הסדר: מזונות, הגפן, העץ, האדמה ושהכול. בתוך ברכת העץ קודמים פירות שבעת המינים, לפי סמיכותם למילה ״ארץ״ בפסוק. יש דעות שהמאכל החביב קודם, ויש מנהגים שונים. ברכת העץ והאדמה פוטרת מין דומה רק כשהתכוונו אליו. בסעודה עם לחם, המוציא פוטר את רוב המאכלים. במעשה שואלים רב. <Link href="/study/Shulchan_Arukh,_Orach_Chayim.211" className="text-accent underline underline-offset-4">המקור בשולחן ערוך, סימן רי״א</Link></p></main>;
}
