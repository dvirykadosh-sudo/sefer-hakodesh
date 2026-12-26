import { ogPage } from "@/lib/og";
import Icon from "@/components/ui/Icon";
import type { Metadata } from "next";
import Link from "next/link";
import { getHebrewVersions, getVersionSegments, SefariaError } from "@/lib/sefaria";
import { heRefFromUrl, parseUrlRef, studyHref, safeDecode } from "@/lib/refs";
import type { VersionInfo } from "@/lib/versions";
import CompareClient from "@/components/compare/CompareClient";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import RetryButton from "@/components/RetryButton";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ ref: string }>; searchParams: Promise<{ a?: string; b?: string; c?: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { ref } = await params;
  const p = parseUrlRef(ref);
  const he = p?.book ? heRefFromUrl(p.base) : "השוואת נוסחים";
  return { openGraph: { images: [ogPage("/compare")] }, title: `השוואת נוסחים — ${he}`, description: `השוואה מילה במילה בין מהדורות ${he}: כתבי יד, דפוסים ומהדורות מודרניות` };
}

/** מהדורות ש"מעניין" להשוות אליהן כברירת מחדל, לפי סדר עדיפות: כתבי יד, דפוסים ראשונים, ואחר כך מהדורות אחרות */
const INTERESTING = [/kaufmann|manuscript|כתב יד/i, /venice|ונציה/i, /mechon|wikisource/i, /vilna|romm/i];

function defaults(versions: VersionInfo[]): [string, string] {
  let b: VersionInfo | undefined;
  for (const re of INTERESTING) if (!b) b = versions.find((v) => re.test(v.title) || re.test(v.heTitle));
  b ??= versions[1];
  const a = versions.find((v) => v !== b)!;
  return [a.title, b.title];
}

export default async function ComparePage({ params, searchParams }: Params) {
  const { ref } = await params;
  const sp = await searchParams;
  const parsed = parseUrlRef(ref);
  if (!parsed?.book) return <Problem title="מראה המקום לא זוהה" detail={`לא מצאנו ספר בשם "${safeDecode(ref)}".`} />;
  const urlRef = parsed.base;
  const heRef = heRefFromUrl(urlRef);
  const back = (
    <Link href={studyHref(urlRef)} className="press mt-6 inline-block rounded-lg bg-accent px-5 py-2 font-semibold text-bg">
      חזרה ללימוד {heRef}
    </Link>
  );

  let versions: VersionInfo[];
  try {
    versions = await getHebrewVersions(parsed.book.en);
  } catch (e) {
    return (
      <Problem title="לא הצלחנו לטעון את רשימת המהדורות" detail={e instanceof SefariaError ? e.message : "Sefaria לא זמינה כרגע."}>
        <RetryButton />
      </Problem>
    );
  }
  if (versions.length < 2) {
    return (
      <Problem
        title="אין מה להשוות כאן"
        detail={`ל${parsed.book.he} יש ב-Sefaria ${versions.length ? "מהדורה עברית פתוחה אחת בלבד" : "אין מהדורה עברית פתוחה"}. השוואת נוסחים זמינה למשל במשנה (כתב יד קאופמן מול דפוס וילנא), בירושלמי (דפוס ונציה) ובבבלי.`}
      >
        {back}
      </Problem>
    );
  }

  const [da, db] = defaults(versions);
  const known = (t?: string) => (t && versions.some((v) => v.title === t) ? t : undefined);
  const a = known(sp.a) ?? da;
  let b = known(sp.b) ?? db;
  if (b === a) b = versions.find((v) => v.title !== a)!.title;

  const c = [a, b].includes(sp.c ?? "") ? undefined : known(sp.c);

  let segA, segB, segC;
  try {
    [segA, segB, segC] = await Promise.all([getVersionSegments(urlRef, a), getVersionSegments(urlRef, b), c ? getVersionSegments(urlRef, c).catch(() => undefined) : undefined]);
  } catch (e) {
    return (
      <Problem title="לא הצלחנו לטעון את הנוסחים" detail={e instanceof SefariaError ? e.message : "Sefaria לא זמינה כרגע — נסו שוב בעוד רגע."}>
        <RetryButton />
      </Problem>
    );
  }

  return (
    <>
      <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
        <Breadcrumbs items={[{ label: "כל הספרים", href: "/library" }, { label: heRef, href: studyHref(urlRef) }, { label: "השוואת נוסחים" }]} />
      </div>
      <CompareClient urlRef={urlRef} heRef={heRef} versions={versions} a={a} b={b} c={c} segA={segA} segB={segB} segC={segC} />
    </>
  );
}

function Problem({ title, detail, children }: { title: string; detail: string; children?: React.ReactNode }) {
  return (
    <main className="animate-pop mx-auto max-w-2xl px-4 py-20 text-center">
      <p className="text-6xl"><Icon name="shuffle" /></p>
      <h1 className="mt-4 font-serif text-3xl font-bold">{title}</h1>
      <p className="mt-3 text-muted">{detail}</p>
      {children}
    </main>
  );
}
