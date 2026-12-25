import PageScene from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Link from "next/link";
import NamePsalm from "@/components/school/NamePsalm";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

const description = "תהילים לפי אותיות השם, לרפואת חולה או לעילוי נשמה. השם נשאר במכשיר שלכם.";
export const metadata: Metadata = { title: "תהילים לפי שם", description, openGraph: { title: "תהילים לפי שם", description } };

export default function TehillimPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <PageScene name="spring" y="60%" />
      <div className="no-print"><Breadcrumbs items={[{ label: "תהילים לפי שם" }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">תהילים לפי שם</h1>
      <p className="no-print mt-4 max-w-2xl text-lg leading-relaxed text-muted">במזמור קי״ט יש שמונה פסוקים לכל אות. נוהגים לומר את הפסוקים לפי אותיות השם. השם לא נשמר ולא נשלח.</p>
      <NamePsalm />
      <p className="no-print mt-10"><Link href="/hilulot" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">הילולות צדיקים</Link></p>
    </main>
  );
}
