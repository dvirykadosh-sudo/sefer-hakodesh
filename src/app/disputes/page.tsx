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
export const metadata: Metadata = { title: "מפת מחלוקות", description: "מחלוקות המפרשים על התנ״ך, המשנה והתלמוד — מי אומר מה, מה ההבדל המעשי, וכיצד נפסקה ההלכה." };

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
      <section className="mb-8 border-b border-line">
        <div className="relative mx-auto max-w-6xl px-4 py-12">
          <Breadcrumbs items={[{ label: "מפת המחלוקות" }]} />
        <h1 className="mt-4 font-serif text-4xl font-bold sm:text-6xl">מפת המחלוקות</h1>
        <p className="animate-fade-up mt-3 max-w-3xl text-lg text-muted" style={{ ["--i" as string]: 2 }}>
          {disputes.length} מחלוקות. כל מחלוקת מחולקת לשיטות, ולכל שיטה המפרשים שמחזיקים בה. סננו לפי תחום וספר, או בחרו שני מפרשים כדי לראות את כל המקומות שבהם הם חלוקים זה על זה.
        </p>
        <div className="animate-fade-up mt-5 flex flex-wrap gap-3" style={{ ["--i" as string]: 3 }}>
          <Link href="/disputes/new" className="press rounded-lg bg-accent px-5 py-2 font-semibold text-bg shadow-md transition">
            הציעו מחלוקת
          </Link>
          <Link href="/commentators" className="press rounded-lg border border-line bg-surface px-5 py-2 font-semibold transition hover:border-accent">
            המפרשים על ציר הזמן
          </Link>
          <Link href="/disputes/stats" className="press rounded-lg border border-line bg-surface px-4 py-2 text-sm transition hover:border-accent">
            במספרים
          </Link>
          <Link href="/disputes/quiz" className="press rounded-lg border border-line bg-surface px-4 py-2 text-sm transition hover:border-accent">
            חידון: מי אמר?
          </Link>
          <a href="/api/disputes?format=csv" download className="press rounded-lg border border-line bg-surface px-4 py-2 text-sm transition hover:border-accent">
            CSV
          </a>
          <a href="/api/disputes" className="press rounded-lg border border-line bg-surface px-4 py-2 text-sm transition hover:border-accent">
            {"{ }"} JSON
          </a>
          <a href="/disputes/feed.xml" className="press rounded-lg border border-line bg-surface px-4 py-2 text-sm transition hover:border-accent">
            RSS
          </a>
        </div>
        <p className="mt-4 max-w-3xl text-xs text-muted">
          הסיכומים הם עריכה של האתר (או הצעות קהילה שאושרו בידי עורך), ואינם ציטוט. הלשון המלאה של כל מפרש נטענת חי מ-Sefaria ומאומתת מול מראה המקום.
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
      </div>
    </main>
  );
}
