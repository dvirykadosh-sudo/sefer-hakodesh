import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Bracha from "@/components/play/Bracha";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
const description = "מה מברכים? יותר ממאתיים מאכלים: הברכה שלפני, הברכה שאחרי והמקור בשולחן ערוך.";
export const metadata: Metadata = { title: "מה מברכים?", description, openGraph: { title: "מה מברכים?", description, images: [ogPage("/bracha")] } };
export default function BrachaPage() {
  return <main className="mx-auto max-w-6xl px-4 py-8"><Breadcrumbs items={[{ href: "/gates/blessings", label: "ברכות והודיה" }, { label: "מה מברכים?" }]} /><h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">מה מברכים?</h1><p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">בוחרים מאכל ורואים מה מברכים לפניו ואחריו. הכוונה למאכל כשהוא לבדו ובצורתו הרגילה.</p><p className="mt-4 flex flex-wrap gap-x-8 text-lg"><Link href="/bracha/order" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">איזו ברכה קודם?</Link><Link href="/bracha/game" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">משחק הברכות</Link></p><Bracha /><p className="mt-10 max-w-2xl leading-relaxed text-muted">בתערובת מברכים על העיקר, ומאכל מעובד או מרוסק עשוי להשתנות. הדברים מובאים ללימוד, ובמעשה שואלים רב. <Link href="/gates/blessings" className="text-accent underline underline-offset-4">הכללים והמקורות</Link></p></main>;
}
