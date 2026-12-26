import { ogPage } from "@/lib/og";
import PageScene from "@/components/ui/PageScene";
import Icon from "@/components/ui/Icon";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Link from "next/link";
import { getAllDisputes, getFeaturedDisputeId } from "@/lib/disputes-server";
import DisputesExplorer from "@/components/DisputesExplorer";
import { getDailyLearning } from "@/lib/sefaria";
import { PARASHOT } from "@/data/parashot";
import { disputesInParasha } from "@/lib/dispute-extras";
import { within } from "@/lib/within";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { openGraph: { images: [ogPage("/disputes")] }, title: "מפת מחלוקות", description: "מחלוקות המפרשים על התנ״ך, המשנה והתלמוד — מי אומר מה, מה ההבדל המעשי, וכיצד נפסקה ההלכה." };

export default async function DisputesPage({ searchParams }: { searchParams: Promise<{ a?: string; b?: string; corpus?: string; domain?: string; tag?: string }> }) {
  const sp = await searchParams;
  const [disputes, featuredId] = await Promise.all([getAllDisputes(), getFeaturedDisputeId()]);
  // פרשת השבוע (מלוח Sefaria) — והמחלוקות הממופות בה. בלי רשת: פשוט לא מוצג
  const parashaHe = await within(getDailyLearning(), 3000)
    .then((d) => d.items.find((i) => i.titleEn === "Parashat Hashavua")?.displayHe ?? null)
    .catch(() => null);
  // פרשות מחוברות ("ויקהל-פקודי") — שתיהן
  const parts = (parashaHe ?? "").replace(/^פרשת\s+/, "").split(/[-–]/).map((x) => x.trim());
  const found = PARASHOT.filter((p) => parts.includes(p.he));
  const parasha = found.length ? { he: parts.join("-") } : null;
  const inParasha = found.flatMap((p) => disputesInParasha(disputes, p));
  return (
    <main className="pb-20">
      <PageScene name="two-ways" y="55%" />
      <section className="mb-8 border-b border-line">
        <div className="relative mx-auto max-w-6xl px-4 py-12">
          <Breadcrumbs items={[{ label: "מפת המחלוקות" }]} />
          <h1 className="mt-4 font-serif text-5xl font-bold sm:text-7xl">מפת המחלוקות</h1>
          <p className="mt-4 max-w-2xl text-xl leading-relaxed text-muted">
            מי סובר מה, מאיפה זה נלמד, ומה יוצא מזה למעשה. {disputes.length} מחלוקות, וכל אחת מחולקת לשיטות ולמפרשים שמחזיקים בהן.
          </p>
          <ul className="mt-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4" data-dispute-nav>
            {([
              ["/commentators", "people", "המפרשים", "מי חי מתי ואיפה"],
              ["/disputes/quiz", "help", "חידון: מי אמר?", "מזהים את בעל השיטה"],
              ["/disputes/cards", "cards", "כרטיסיות", "לחזרה ולזיכרון"],
              ["/disputes/stats", "chart", "במספרים", "מי חולק על מי"],
              ["/disputes/map", "compass", "ארץ המחלוקות", "מפת אזורים לפי נושא"],
              ["/disputes/paper", "doc", "מחלוקת השבוע", "עמוד שער של עיתון"],
            ] as const).map(([href, icon, title, text]) => (
              <li key={href} className="border-t border-line">
                <Link href={href} className="group flex items-start gap-3 py-4">
                  <span className="mt-0.5 text-2xl text-accent"><Icon name={icon} /></span>
                  <span><span className="block font-serif text-xl font-bold group-hover:text-accent">{title}</span><span className="block text-sm text-muted">{text}</span></span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 max-w-3xl text-sm text-muted">
            הסיכומים הם עריכה של האתר (או הצעות קהילה שאושרו בידי עורך), ואינם ציטוט. הלשון המלאה של כל מפרש נטענת חי מ-Sefaria ומאומתת מול מראה המקום. חסרה מחלוקת?{" "}
            <Link href="/disputes/new" className="font-semibold text-accent underline underline-offset-4">הציעו אותה</Link>.
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-4">
      {parasha && (
        <p className="mb-4 rounded-2xl border border-line bg-surface px-4 py-2 text-sm" data-parasha-disputes>
          פרשת השבוע — <b>{parasha.he}</b>:{" "}
          {inParasha.length ? (
            inParasha.map((d, i) => (
              <span key={d.id}>
                {i > 0 && " · "}
                <Link href={`/disputes/${encodeURIComponent(d.id)}`} className="font-semibold text-accent hover:underline">
                  {d.topic}
                </Link>
              </span>
            ))
          ) : (
            <span className="text-muted">
              עוד לא מופו מחלוקות בפרשה.{" "}
              <Link href="/disputes/new" className="underline">
                הציעו אחת
              </Link>
            </span>
          )}
        </p>
      )}
      <DisputesExplorer disputes={disputes} initialA={sp.a} initialB={sp.b} initialCorpus={sp.corpus} featuredId={featuredId} initialDomain={sp.domain} initialTag={sp.tag} />
        <p className="mt-14 border-t border-line pt-5 text-sm text-muted">
          כל המחלוקות פתוחות לשימוש:{" "}
          <a href="/api/disputes?format=csv" download className="underline underline-offset-4 hover:text-accent">טבלה (CSV)</a>,{" "}
          <a href="/api/disputes" className="underline underline-offset-4 hover:text-accent">נתונים למפתחים (JSON)</a>,{" "}
          <a href="/disputes/feed.xml" className="underline underline-offset-4 hover:text-accent">עדכונים על מחלוקות חדשות (RSS)</a>
        </p>
      </div>
    </main>
  );
}
