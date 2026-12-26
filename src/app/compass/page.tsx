import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Compass from "@/components/siddur/Compass";

export const metadata: Metadata = { openGraph: { images: [ogPage("/compass")] }, title: "מצפן לתפילה", description: "לאיזה כיוון מתפללים: מצפן אל מקום המקדש, לפי המקום שלכם או לפי עיר." };

export default function CompassPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/siddur", label: "סידור עדות המזרח" }, { label: "מצפן" }]} />
      <h1 className="mb-10 text-center font-serif text-6xl font-bold">מצפן לתפילה</h1>
      <Compass />
      <div className="mx-auto mt-16 max-w-2xl space-y-4 font-serif text-lg leading-loose">
        <p>העומד בתפילה בחוץ לארץ מכוון את לבו כנגד ארץ ישראל, בארץ ישראל כנגד ירושלים, ובירושלים כנגד בית המקדש (<Link href="/study/Berakhot.30a" className="text-accent underline underline-offset-4">ברכות ל ע״א</Link>). מי שאינו יכול לכוון את הרוחות יכוון את לבו כנגד אביו שבשמים.</p>
        <p>להחזיק את הטלפון שטוח, רחוק ממתכת ומרמקולים. אם המחט קופצת, מציירים איתו באוויר את הספרה 8 כדי לכייל. בבית כנסת מתפללים לכיוון ההיכל.</p>
        <p className="font-sans text-sm text-muted">המיקום וחיישן הכיוון נקראים במכשיר בלבד. שום דבר מהם לא נשלח ולא נשמר.</p>
      </div>
    </main>
  );
}
