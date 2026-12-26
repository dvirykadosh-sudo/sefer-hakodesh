import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import DisputeEditor from "@/components/disputes/DisputeEditor";
import { dtoToSeed, getCommentatorList, getDispute } from "@/lib/disputes-server";
import { parseUrlRef } from "@/lib/refs";
import type { SeedDispute } from "@/data/disputes-seed";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { openGraph: { images: [ogPage("/disputes/new")] }, title: "הצעת מחלוקת", description: "הוסיפו מחלוקת חדשה למפת המחלוקות לפי מפרש — עם אימות אוטומטי של המקורות מול Sefaria." };

type Search = { searchParams: Promise<{ ref?: string; segment?: string; correct?: string }> };

export default async function SuggestPage({ searchParams }: Search) {
  const sp = await searchParams;
  const commentators = await getCommentatorList();
  let initial: SeedDispute | undefined;
  let correcting: string | undefined;
  if (sp.correct) {
    const d = await getDispute(sp.correct).catch(() => null);
    if (d) {
      initial = dtoToSeed(d);
      correcting = d.id;
    }
  } else if (sp.ref) {
    const p = parseUrlRef(sp.ref);
    if (p?.book) initial = { ref: p.base, segment: Math.max(1, Number(sp.segment) || 1), topic: "", question: "", nafkaMina: "", positions: [{ summary: "", holders: [{ slug: "", quote: "" }] }, { summary: "", holders: [{ slug: "", quote: "" }] }] };
  }
  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <header className="animate-fade-up mb-6">
        <Breadcrumbs items={[{ href: "/disputes", label: "מחלוקות" }, { label: correcting ? "הצעת תיקון" : "הצעת מחלוקת" }]} />
        <h1 className="mt-2 font-serif text-5xl font-bold sm:text-6xl">{correcting ? "הצעת תיקון למחלוקת" : "הצעת מחלוקת חדשה"}</h1>
        <p className="mt-2 max-w-2xl text-muted">
          מצאתם מחלוקת יפה בין המפרשים? מפו אותה כאן. בחרו את הקטע, נסחו את השאלה, שייכו כל מפרש לשיטה ובחרו את הפירוש המדויק שלו — המערכת תבדוק שכל מראי המקום קיימים ב-Sefaria.
        </p>
      </header>
      <DisputeEditor mode="suggest" initial={initial} correctsId={correcting} commentators={commentators} />
    </main>
  );
}
