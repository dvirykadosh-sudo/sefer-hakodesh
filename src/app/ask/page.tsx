import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { Suspense } from "react";
import { headers } from "next/headers";
import Link from "next/link";
import { startAnswer, type AskFeed } from "@/lib/ask-stream";
import AskSectionView from "@/components/ask/AskSectionView";
import PartRetry from "@/components/ask/PartRetry";
import AskKeys from "@/components/ask/AskKeys";
import { getAllDisputes } from "@/lib/disputes-server";
import { rateLimited } from "@/lib/api-utils";
import AskForm from "@/components/ask/AskForm";
import { AskAnswerTools, AskHistory } from "@/components/ask/AskExtras";
import RetryButton from "@/components/RetryButton";
import { localDayNumber } from "@/lib/extras";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ q?: string; title?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams;
  return {
    title: q ? `שאל: ${q.slice(0, 40)}` : "שאל את הספרייה",
    description: q
      ? `"${q.slice(0, 80)}" — תשובה מסודרת מתוך המקורות: הטקסט, המפרשים, מפת המחלוקות ו-Sefaria, בלי AI.`
      : "שואלים בעברית — על מקום, מפרש, מחלוקת, מושג או מילה — ומקבלים תשובה מסודרת מתוך המקורות עצמם, בלי AI.",
    alternates: { canonical: "/ask" },
    robots: { index: !q },
  };
}

/** שאלות לדוגמה לפי נושא — בכל יום מוצגות 4 אחרות מכל נושא */
const EXAMPLE_GROUPS: [string, string[]][] = [
  ["תנ״ך ופרשה", ["פרשת השבוע", "פרשת לך לך", "בראשית א:ג", "מה אומר רש״י על בראשית א א", "רמב״ן ורש״י", "פרשת וישלח", "מה אומר אבן עזרא על שמות ג יד", "מגילת רות"]],
  ["משנה וגמרא", ["הדף היומי", "מה דעת התוספות בברכות ב עמוד א", "קריאת שמע של ערבית", "בית שמאי ובית הלל", "מי היה רבי עקיבא", "אסמכתא", "מה זה ק״ו", "הדף היומי מחר"]],
  ["חגים וזמנים", ["חנוכה", "פסח", "ראש השנה", "פורים", "זמני שבת", "זמני היום", "סוף זמן קריאת שמע", "מה התאריך העברי"]],
  ["כלים ושונות", ["גימטריה של שלום", "כמה דפים יש בברכות", "הפתע אותי", "ספירת העומר", "איפה כתוב הוו מתונים בדין", "מתי חי הרמב״ן", "תפילין", "איפה כתוב אין מעמידין"]],
];

function examplesForToday(): [string, string[]][] {
  const day = localDayNumber(new Date());
  return EXAMPLE_GROUPS.map(([title, list]) => [title, Array.from({ length: 4 }, (_, i) => list[(day * 4 + i) % list.length])]);
}

export default async function AskPage({ searchParams }: Props) {
  const sp = await searchParams;
  // מגיע גם משיתוף (share_target): text ב-q, ולפעמים רק title
  const q = (sp.q || sp.title || "").trim().slice(0, 200);
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs items={[{ label: "שאל" }]} />
      <header className="animate-fade-up text-center">
        <h1 className="orn-title font-serif text-4xl font-black sm:text-5xl">
          <span className="gilt">שאל</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">
          כתבו שאלה בעברית או באנגלית — מראה מקום, מפרש, שני מפרשים, מושג או מילה. התשובה מורכבת <b className="text-ink">מהמקורות עצמם</b>: הטקסט, הפירושים, מפת
          המחלוקות ו-Sefaria, עם קישור לכל דבר. בלי בינה מלאכותית ובלי ניסוח של מכונה.
        </p>
      </header>
      <div className="no-print animate-fade-up relative z-30 mt-6" style={{ ["--i" as string]: 1 }}>
        <AskForm initial={q} autoFocus={!q} slashFocus />
      </div>
      {q ? (
        <Suspense key={q} fallback={<AnswerSkeleton />}>
          <Answer q={q} />
        </Suspense>
      ) : (
        <section aria-label="דוגמאות" className="mt-8">
          <p className="orn-rule text-sm">
            <span>למשל</span>
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2" data-ask-groups>
            {examplesForToday().map(([title, list], g) => (
              <div key={title} className="rounded-2xl border border-line bg-surface p-4">
                <h2 className="mb-2 text-sm font-semibold text-muted">{title}</h2>
                <div className="flex flex-wrap gap-2">
                  {[...new Set(list)].map((e, i) => (
                    <Link key={e} href={`/ask?q=${encodeURIComponent(e)}`} className="animate-pop press rounded-lg border border-line bg-bg px-3 py-1 text-sm hover:border-gold hover:text-gold" style={{ ["--i" as string]: g * 4 + i }}>
                      {e}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <AskHistory />
        </section>
      )}
    </main>
  );
}

function AnswerSkeleton() {
  return (
    <div className="mt-8 space-y-4" aria-busy="true" aria-label="מחפשים במקורות">
      <p className="text-center text-sm text-muted">מחפשים במקורות…</p>
      {[0, 1, 2].map((i) => (
        <div key={i} className="shimmer h-28 rounded-2xl" />
      ))}
    </div>
  );
}

async function Answer({ q }: { q: string }) {
  const h = await headers();
  const req = new Request("http://local/ask", { headers: h });
  if (rateLimited(req, "ask", 30, 60_000)) {
    return <p className="mt-8 rounded-2xl border border-line bg-surface p-6 text-center">יותר מדי שאלות בדקה האחרונה. נסו שוב בעוד רגע.</p>;
  }
  const feed = startAnswer(q, { getAllDisputes });
  return (
    <div className="ask-answer mt-8 space-y-6">
      <p className="hidden text-center font-serif text-2xl font-bold print:block">שאל: {q}</p>
      <Suspense fallback={<p role="status" className="text-center text-sm text-muted">מחפשים במקורות. כל חלק מופיע כשהוא מוכן…</p>}>
        <AnswerHead feed={feed} q={q} />
      </Suspense>
      <AskKeys />
      <Suspense fallback={<div className="shimmer h-40 rounded-lg" aria-hidden />}>
        <Part feed={feed} i={0} />
      </Suspense>
      <Suspense fallback={null}>
        <AnswerTail feed={feed} q={q} />
      </Suspense>
    </div>
  );
}

/** חלק אחד בתשובה, ואחריו הבא בתור */
async function Part({ feed, i }: { feed: AskFeed; i: number }) {
  const s = await feed.at(i);
  if (!s) return null;
  return (
    <>
      <AskSectionView s={s} />
      <Suspense fallback={<div className="shimmer h-24 rounded-lg" aria-hidden />}>
        <Part feed={feed} i={i + 1} />
      </Suspense>
    </>
  );
}

async function AnswerHead({ feed, q }: { feed: AskFeed; q: string }) {
  const r = await feed.done;
  if (!r)
    return (
      <div className="rounded-lg border border-line bg-surface p-6 text-center">
        <p>לא הצלחנו לענות כרגע. Sefaria לא זמינה.</p>
        <RetryButton />
      </div>
    );
  const { ans, secs } = r;
  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-center gap-3 text-sm text-muted">
        <span aria-live="polite">
          {ans.sections.length ? (ans.sections.length === 1 ? "נמצא חלק אחד בתשובה" : `נמצאו ${ans.sections.length} חלקים בתשובה`) : "לא נמצאה תשובה במקורות"}
          <span className="text-xs" data-ask-time>
            {" "}
            · {secs < 0.1 ? "מיידי" : `${secs.toLocaleString("he-IL", { maximumFractionDigits: 1 })} שנ׳`}
          </span>
        </span>
        <AskAnswerTools q={q} brief={ans.brief} />
      </div>
      {ans.brief && (
        <p className="animate-fade-up mx-auto max-w-2xl rounded-2xl border border-gold/40 bg-accent-soft px-4 py-2 text-center" data-ask-brief>
          <b className="text-gold">בקצרה: </b>
          {ans.brief}
        </p>
      )}
      {ans.understood.length > 0 && (
        <p className="animate-fade-up flex flex-wrap items-center justify-center gap-2 text-sm">
          <span className="text-muted">זיהינו:</span>
          {ans.understood.map((u) => (
            <span key={u} className="inline-flex items-center gap-1 rounded-lg border border-gold/40 bg-accent-soft px-3 py-0.5 text-gold">
              {u}
              {!/^חיפוש מילולי/.test(u) && (
                <Link href={`/ask?q=${encodeURIComponent(`חיפוש: ${q}`)}`} title="לא לזה התכוונתי — לחפש את המילים כפי שהן, בלי זיהוי" aria-label={`ביטול הזיהוי "${u}" וחיפוש המילים כפי שהן`} className="rounded-lg px-1 text-xs text-muted hover:bg-surface hover:text-ink" data-undetect>
                  ✕
                </Link>
              )}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}

async function AnswerTail({ feed, q }: { feed: AskFeed; q: string }) {
  const r = await feed.done;
  if (!r) return null;
  const { ans } = r;
  return (
    <div className="space-y-6">
      {ans.related.length > 0 && (
        <nav aria-label="שאלות המשך" className="text-center">
          <p className="orn-rule text-sm">
            <span>אפשר לשאול גם</span>
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {ans.related.map((r) => (
              <Link key={r} href={`/ask?q=${encodeURIComponent(r)}`} className="press rounded-lg border border-line bg-surface px-3 py-1 text-sm hover:border-gold hover:text-gold">
                {r}
              </Link>
            ))}
          </div>
        </nav>
      )}
      {ans.suggestions.map((s) => (
        <p key={s} className="rounded-2xl border border-line p-5 text-center text-muted">
          {s}
        </p>
      ))}
      {ans.problems.length > 0 && <PartRetry q={q} problems={ans.problems} />}
      <p className="pt-2 text-center text-xs text-muted">
        התשובה הורכבה אוטומטית מזיהוי מילים בשאלה — לא מניתוח של משמעות. אם פספסנו, נסו לנסח עם מראה מקום או שם מפרש.
      </p>
    </div>
  );
}
