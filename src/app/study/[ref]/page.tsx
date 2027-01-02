import { firstVerse } from "@/lib/tanakh-local";
import { chapterBrief } from "@/lib/briefs";
import Icon from "@/components/ui/Icon";
import { ogImage } from "@/lib/og";
import { siteUrl } from "@/lib/site";
import type { Metadata } from "next";
import Link from "next/link";
import { getStudyBase, SefariaError, type CommentaryStream, type StudyBase } from "@/lib/sefaria";
import { getDisputesForRef } from "@/lib/disputes-server";
import { reanchorDisputes } from "@/lib/disputes";
import { heRefFromUrl, parseUrlRef, studyHref, safeDecode } from "@/lib/refs";
import StudyClient from "@/components/study/StudyClient";
import RetryButton from "@/components/RetryButton";
import RefJumpBar from "@/components/RefJumpBar";

export const dynamic = "force-dynamic";

/** אחרי הזמן הזה מוצגים הפירושים שכבר הגיעו, והשאר מצטרפים כשיגיעו */
const FIRST_WAVE_MS = 1500;
/** רשימת המפרשים שמתעכבת יותר מזה אינה מעכבת את הטקסט */
const LINKS_WAIT_MS = 400;

type Params = { params: Promise<{ ref: string }>; searchParams: Promise<{ view?: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { ref } = await params;
  const p = parseUrlRef(ref);
  if (!p?.book) return { title: "לימוד" };
  const he = heRefFromUrl(p.base);
  return {
    title: he,
    description: `לימוד ${he} עם המפרשים, מפת מחלוקות לפי מפרש, הלכה ומקבילות — ספר הקודש`,
    openGraph: { title: `${he} · ספר הקודש`, locale: "he_IL", type: "article", images: [ogImage(p.book.corpus.toLowerCase())] },
    alternates: { canonical: studyHref(p.base) },
  };
}

export default async function StudyPage({ params, searchParams }: Params) {
  const { ref } = await params;
  const { view } = await searchParams;
  const parsed = parseUrlRef(ref);

  if (!parsed?.book) {
    return (
      <Problem title="מראה המקום לא זוהה" detail={`לא מצאנו ספר בשם "${safeDecode(ref)}". נסו לחפש שוב:`}>
        <div className="mx-auto mt-6 max-w-xl text-start">
          <RefJumpBar compact autoFocus />
        </div>
      </Problem>
    );
  }

  // המפרשים שמצוטטים במפת המחלוקות נטענים תמיד, גם אם אינם בין המפרשים המרכזיים
  const rawDisputes = await getDisputesForRef(parsed.base).catch(() => []);
  const cited = [...new Set(rawDisputes.flatMap((d) => d.positions.flatMap((p) => p.holders.map((h) => h.slug))))];
  let text: StudyBase;
  let commentary: CommentaryStream;
  try {
    // הזרמה: הטקסט מוצג מיד, טקסטי הפירושים מגיעים כ-Promise ומוזרמים ללקוח כשהם מוכנים
    const res = await getStudyBase(parsed.base, { alsoLoad: cited, linksWaitMs: LINKS_WAIT_MS });
    text = res.base;
    commentary = res.streamCommentary(FIRST_WAVE_MS);
    commentary.first.catch(() => undefined);
    commentary.late.catch(() => undefined); // השגיאה מוצגת בלקוח
  } catch (e) {
    const msg = e instanceof SefariaError ? e.message : "שגיאה לא צפויה בטעינת הטקסט";
    return (
      <Problem title={`לא הצלחנו לטעון את ${heRefFromUrl(parsed.base)}`} detail={msg}>
        <div className="mt-6 flex justify-center gap-3">
          <RetryButton />
          <Link href="/" className="rounded-xl border border-line px-4 py-2 hover:border-accent">לספרייה</Link>
        </div>
      </Problem>
    );
  }

  if (text.segments.length === 0) {
    return (
      <Problem title={`אין טקסט עבור ${heRefFromUrl(parsed.base)}`} detail="ייתכן שהפרק או הדף אינם קיימים בספר זה.">
        <div className="mt-6 flex justify-center gap-3">
          {text.next && <Link href={studyHref(text.next)} className="rounded-xl bg-accent px-4 py-2 font-semibold text-bg">להמשך</Link>}
          <Link href="/" className="rounded-xl border border-line px-4 py-2">לספרייה</Link>
        </div>
      </Problem>
    );
  }

  const disputes = reanchorDisputes(rawDisputes, text.segments);
  let initialSegment = 1;
  if (parsed.focus.length) {
    const hit = text.segments.find((s) => parsed.focus.every((f, i) => s.path[i] === f));
    if (hit) initialSegment = hit.n;
  } else if (disputes.length) {
    initialSegment = Math.min(...disputes.map((d) => d.segment));
  }

  const [nb, nc] = (text.next ?? "").split("."), nextVerse = parsed.book.corpus === "TANAKH" && nc ? firstVerse(nb.replace(/_/g, " "), Number(nc)) : null;
  const initialView = view === "daf" || view === "continuous" ? view : "clean";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: text.heRef,
    inLanguage: "he",
    isPartOf: { "@type": "Book", name: parsed.book.he, alternateName: parsed.book.en },
    citation: text.ref,
    url: `${siteUrl()}${studyHref(text.urlRef)}`,
    isAccessibleForFree: true,
    publisher: { "@type": "Organization", name: "ספר הקודש" },
    sourceOrganization: { "@type": "Organization", name: "Sefaria", url: "https://www.sefaria.org" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {!parsed.focus.length && <span hidden data-open-at={initialSegment} />}
      <StudyClient key={text.urlRef} base={text} commentary={commentary.first} late={commentary.late} disputes={disputes} initialSegment={initialSegment} initialView={initialView} nextVerse={nextVerse} brief={parsed.book.corpus === "TANAKH" ? chapterBrief(parsed.book.en, Number(parsed.section)) : null} />
      {parsed.book.corpus === "BAVLI" && (
        <p className="no-print mx-auto max-w-3xl px-4 pb-6 text-center text-xs text-muted" data-talmud-credit>
          נוסח הגמרא: <bdi>William Davidson Edition - Vocalized Aramaic</bdi> (ניקוד ופיסוק: הרב עדין אבן־ישראל שטיינזלץ, הוצאת קורן), מתוך{" "}
          <a href={`https://www.sefaria.org/${text.urlRef}`} className="underline" target="_blank" rel="noreferrer">Sefaria</a>, ברישיון{" "}
          <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.he" className="underline" target="_blank" rel="noreferrer">CC BY-NC</a>. מוצג לצרכים לימודיים לא־מסחריים בלבד.
        </p>
      )}
    </>
  );
}

function Problem({ title, detail, children }: { title: string; detail: string; children?: React.ReactNode }) {
  return (
    <main className="animate-pop mx-auto max-w-2xl px-4 py-20 text-center">
      <p className=" text-6xl" style={{ ["--dur" as string]: "4s" }}><Icon name="books" /></p>
      <h1 className="mt-4 font-serif text-3xl font-bold">{title}</h1>
      <p className="mt-3 text-muted">{detail}</p>
      {children}
    </main>
  );
}
