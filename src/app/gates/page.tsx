import PageScene from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { GATES } from "@/lib/gates";

const description = "שערי לימוד בתנ״ך: פסוק לכל מצב, מלכים ונביאים, נשות התנ״ך, מידה בשבוע, שיחות גדולות, מקומות, ל״ט מלאכות, המשכן, הנביאים, ברכות, ליל הסדר, לימוד גמרא, מעגל החיים, מנהגי העדות וחודש אלול.";
export const metadata: Metadata = { title: "שערי לימוד", description, openGraph: { title: "שערי לימוד", description } };

export default function GatesPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <PageScene name="gate" y="55%" />
      <Breadcrumbs items={[{ label: "שערי לימוד" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">שערי לימוד</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">נכנסים לתנ״ך דרך נושא. בכל שער פסוקים, הסבר קצר ודרך אל הפרק המלא עם המפרשים.</p>
      <ul className="mt-8 grid gap-x-12 md:grid-cols-2">
        {[...GATES.map((g) => ({ h: `/gates/${g.id}`, t: g.t, x: g.sub })), { h: "/stories", t: "סיפור והלכה", x: "סיפור מהתנ״ך וההלכה שחכמים למדו ממנו" }].map((g) => (
          <li key={g.h} className="border-b border-line"><Link href={g.h} className="group block py-7"><b className="font-serif text-3xl group-hover:text-accent">{g.t}</b><span className="mt-2 block text-lg text-muted">{g.x}</span></Link></li>
        ))}
      </ul>
    </main>
  );
}
