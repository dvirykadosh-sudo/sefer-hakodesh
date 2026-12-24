import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { Suspense } from "react";
import { headers } from "next/headers";
import Link from "next/link";
import { cachedAnswer } from "@/lib/ask-cache";
import AskKeys from "@/components/ask/AskKeys";
import { studyLink, type AskAnswer, type AskSection } from "@/lib/ask";
import { getAllDisputes } from "@/lib/disputes-server";
import { heRefFromUrl, studyHref } from "@/lib/refs";
import { sefariaSiteUrl } from "@/lib/text-utils";
import { rateLimited } from "@/lib/api-utils";
import AskForm from "@/components/ask/AskForm";
import { AskAnswerTools, AskHistory } from "@/components/ask/AskExtras";
import { toHebrewNumeral } from "@/lib/refs";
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
  ["📖 תנ״ך ופרשה", ["פרשת השבוע", "פרשת לך לך", "בראשית א:ג", "מה אומר רש״י על בראשית א א", "רמב״ן ורש״י", "פרשת וישלח", "מה אומר אבן עזרא על שמות ג יד", "מגילת רות"]],
  ["📜 משנה וגמרא", ["הדף היומי", "מה דעת התוספות בברכות ב עמוד א", "קריאת שמע של ערבית", "בית שמאי ובית הלל", "מי היה רבי עקיבא", "אסמכתא", "מה זה ק״ו", "הדף היומי מחר"]],
  ["🕯️ חגים וזמנים", ["חנוכה", "פסח", "ראש השנה", "פורים", "זמני שבת", "זמני היום", "סוף זמן קריאת שמע", "מה התאריך העברי"]],
  ["🧮 כלים ושונות", ["גימטריה של שלום", "כמה דפים יש בברכות", "הפתע אותי", "ספירת העומר", "איפה כתוב הוו מתונים בדין", "מתי חי הרמב״ן", "תפילין", "איפה כתוב אין מעמידין"]],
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
          כתבו שאלה בעברית — מראה מקום, מפרש, שני מפרשים, מושג או מילה. התשובה מורכבת <b className="text-ink">מהמקורות עצמם</b>: הטקסט, הפירושים, מפת
          המחלוקות ו-Sefaria, עם קישור לכל דבר. בלי בינה מלאכותית ובלי ניסוח של מכונה.
        </p>
      </header>
      <div className="no-print animate-fade-up mt-6" style={{ ["--i" as string]: 1 }}>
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
                    <Link key={e} href={`/ask?q=${encodeURIComponent(e)}`} className="animate-pop press rounded-full border border-line bg-bg px-3 py-1 text-sm hover:border-gold hover:text-gold" style={{ ["--i" as string]: g * 4 + i }}>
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
  let ans: AskAnswer;
  const t0 = Date.now();
  try {
    ans = (await cachedAnswer(q, { getAllDisputes })).ans;
  } catch {
    return (
      <div className="mt-8 rounded-2xl border border-line bg-surface p-6 text-center">
        <p>לא הצלחנו לענות כרגע — Sefaria לא זמינה.</p>
        <RetryButton />
      </div>
    );
  }
  const secs = (Date.now() - t0) / 1000;
  return (
    <div className="ask-answer mt-8 space-y-6">
      <p className="hidden text-center font-serif text-2xl font-bold print:block">שאל: {q}</p>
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
            <span key={u} className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-accent-soft px-3 py-0.5 text-gold">
              {u}
              {!/^חיפוש מילולי/.test(u) && (
                <Link href={`/ask?q=${encodeURIComponent(`חיפוש: ${q}`)}`} title="לא לזה התכוונתי — לחפש את המילים כפי שהן, בלי זיהוי" aria-label={`ביטול הזיהוי "${u}" וחיפוש המילים כפי שהן`} className="rounded-full px-1 text-xs text-muted hover:bg-surface hover:text-ink" data-undetect>
                  ✕
                </Link>
              )}
            </span>
          ))}
        </p>
      )}
      <AskKeys />
      {ans.sections.map((s, i) => (
        <div key={i} className="animate-fade-up scroll-mt-24 outline-none" style={{ ["--i" as string]: i + 1 }} data-ask-section tabIndex={-1}>
          <Section s={s} />
          <p className="no-print mt-1 px-2 text-[11px] text-muted" data-ask-why>
            למה זה כאן: {whyShown(s)}
          </p>
        </div>
      ))}
      {ans.related.length > 0 && (
        <nav aria-label="שאלות המשך" className="text-center">
          <p className="orn-rule text-sm">
            <span>אפשר לשאול גם</span>
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {ans.related.map((r) => (
              <Link key={r} href={`/ask?q=${encodeURIComponent(r)}`} className="press rounded-full border border-line bg-surface px-3 py-1 text-sm hover:border-gold hover:text-gold">
                {r}
              </Link>
            ))}
          </div>
        </nav>
      )}
      {ans.suggestions.map((s) => (
        <p key={s} className="rounded-2xl border border-dashed border-line p-5 text-center text-muted">
          {s}
        </p>
      ))}
      {ans.problems.length > 0 && (
        <div role="status" className="rounded-2xl border border-line bg-surface-2 p-4 text-sm text-muted">
          <p>חלק מהתשובה לא נטען:</p>
          <ul className="mt-1 list-inside list-disc">
            {ans.problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <RetryButton />
        </div>
      )}
      <p className="pt-2 text-center text-xs text-muted">
        התשובה הורכבה אוטומטית מזיהוי מילים בשאלה — לא מניתוח של משמעות. אם פספסנו, נסו לנסח עם מראה מקום או שם מפרש.
      </p>
    </div>
  );
}

/** הסבר קצר למה החלק הופיע בתשובה */
function whyShown(s: AskSection): string {
  switch (s.kind) {
    case "ref":
      return `זיהינו בשאלה מראה מקום (${s.heRef}).`;
    case "comments":
      return `זיהינו שם מפרש (${s.commentators.join(", ")}) יחד עם מראה מקום.`;
    case "disputes":
      return "המחלוקות קשורות למקום, לנושא או למפרשים שבשאלה.";
    case "commentator":
      return `זיהינו בשאלה את ${s.he}.`;
    case "topic":
      return "מילה בשאלה תואמת נושא באינדקס הנושאים של Sefaria.";
    case "search":
      return s.exact ? "שאלתם איפה כתוב — חיפשנו את הביטוי המדויק." : "חיפוש מילות התוכן שבשאלה בכל הספרייה.";
    case "sources":
      return "רשימת מקורות שמתאימה לנושא או למועד שבשאלה.";
    case "word":
      return "מילה בשאלה נמצאה במילונים.";
    case "daily":
      return "ביקשתם לימוד יומי.";
    case "fact":
      return "השאלה מבקשת עובדה (תאריך, מחבר, מספר, הגדרה וכדומה).";
  }
}

function Card({ title, icon, children, more }: { title: string; icon: string; children: React.ReactNode; more?: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
      <h2 className="mb-3 flex items-center gap-2 border-b border-gold/25 pb-2 font-serif text-xl font-bold">
        <span aria-hidden>{icon}</span>
        {title}
      </h2>
      {children}
      {more && <div className="mt-3 text-sm font-semibold text-accent">{more}</div>}
    </section>
  );
}

function Section({ s }: { s: AskSection }) {
  switch (s.kind) {
    case "ref":
      return (
        <Card title={s.segment ? `${s.heRef}, ${s.noun} ${toHebrewNumeral(s.segment, false)}` : s.heRef} icon="📜" more={<Link href={studyLink(s.urlRef, s.segment)}>ללימוד {s.heRef} עם המפרשים ←</Link>}>
          <div className="space-y-2">
            {s.segments.map((x) => (
              <p key={x.n} className="text-source sefaria-html text-lg">
                <span className="me-2 rounded-full bg-surface-2 px-2 py-0.5 align-middle font-sans text-xs text-muted">{x.label}</span>
                <span dangerouslySetInnerHTML={{ __html: x.html }} />
              </p>
            ))}
          </div>
          {!s.segment && s.total > s.segments.length && <p className="mt-2 text-xs text-muted">ועוד {s.total - s.segments.length} קטעים…</p>}
        </Card>
      );
    case "comments":
      return (
        <Card title={`${s.commentators.join(" ו")} על ${s.heRef}${s.segment ? `, ${s.noun} ${toHebrewNumeral(s.segment, false)}` : ""}`} icon="✒️" more={<Link href={studyLink(s.urlRef, s.segment)}>לכל המפרשים על הקטע ←</Link>}>
          {s.comments.length ? (
            <div className="space-y-3">
              {s.comments.map((c, i) => (
                <div key={i} className="border-s-2 border-gold/50 ps-3">
                  <p className="text-xs font-semibold text-gold">{c.commentator}</p>
                  {c.dibur && <p className="font-serif font-bold">{c.dibur}</p>}
                  <div className="font-rashi sefaria-html leading-relaxed" dangerouslySetInnerHTML={{ __html: c.html }} />
                  <a href={sefariaSiteUrl(c.sourceRef)} target="_blank" rel="noreferrer" className="text-[11px] text-muted hover:underline">
                    {c.sourceRef}
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted">ל{s.commentators.join(" ול")} אין פירוש כאן ב-Sefaria ({s.noun} {toHebrewNumeral(s.segment, false)}). נסו {s.noun} סמוך.</p>
          )}
        </Card>
      );
    case "disputes":
      return (
        <Card title={s.title} icon="⚖️" more={<Link href="/disputes">לכל מפת המחלוקות ←</Link>}>
          <ul className="space-y-4">
            {s.items.map((d) => (
              <li key={d.id}>
                <Link href={studyHref(`${d.ref}.${d.segment}`)} className="group block">
                  <p className="text-xs text-muted">{d.heRef}</p>
                  <p className="font-serif text-lg font-bold group-hover:text-gold">{d.topic}</p>
                  <p className="text-sm text-muted">{d.question}</p>
                </Link>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {d.positions.map((p, i) => (
                    <div key={i} className="rounded-xl border border-line bg-surface-2 p-3 text-sm" style={{ borderInlineStartWidth: 3, borderInlineStartColor: `var(--pos-${"abcd"[i % 4]})` }}>
                      <p className="font-semibold">{p.holders.join(", ")}</p>
                      <p className="mt-1 text-ink/85">{p.summary}</p>
                    </div>
                  ))}
                </div>
                {d.halakha && <p className="mt-2 text-sm"><b className="text-gold">להלכה:</b> {d.halakha}</p>}
              </li>
            ))}
          </ul>
        </Card>
      );
    case "commentator":
      return (
        <Card title={s.he} icon="🕰️" more={s.href ? <Link href={s.href}>לדף המפרש ←</Link> : null}>
          <p className="text-sm text-muted">
            {s.era}
            {s.years ? ` · ${s.years}` : ""} · {s.disputes} מחלוקות ממופות
          </p>
          {s.bio && <p className="mt-2 leading-relaxed">{s.bio}</p>}
          <p className="mt-2 text-[11px] text-muted">הביוגרפיה מ-Sefaria</p>
        </Card>
      );
    case "topic":
      return (
        <Card
          title={s.topic.titleHe}
          icon="📚"
          more={
            <a href={`https://www.sefaria.org/topics/${encodeURIComponent(s.topic.slug)}`} target="_blank" rel="noreferrer">
              {s.topic.numSources} מקורות על הנושא ב-Sefaria ←
            </a>
          }
        >
          {s.topic.period && <p className="text-sm text-muted">{s.topic.period}</p>}
          {s.topic.description && <p className="mt-1 leading-relaxed">{s.topic.description}</p>}
          {s.topic.sources.length > 0 && (
            <>
              <p className="mt-4 text-sm font-semibold text-gold">מקורות מרכזיים</p>
              <ul className="mt-1 space-y-1.5 text-sm">
                {s.topic.sources.map((src) => (
                  <li key={src.ref}>
                    {src.studyRef ? (
                      <Link href={studyHref(src.studyRef)} className="font-semibold hover:text-gold">
                        {heRefFromUrl(src.studyRef)}
                      </Link>
                    ) : (
                      <a href={sefariaSiteUrl(src.ref)} target="_blank" rel="noreferrer" className="font-semibold hover:text-gold" dir="auto">
                        {src.ref}
                      </a>
                    )}
                    {src.title && <span className="text-muted"> — {src.title}</span>}
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      );
    case "fact":
      return (
        <Card title={s.title} icon="✦" more={s.href ? <Link href={s.href}>{s.hrefLabel ?? "עוד ←"}</Link> : undefined}>
          <dl className="space-y-1.5">
            {s.rows.map((r) => (
              <div key={r.label} className="flex flex-wrap items-baseline gap-x-3">
                <dt className="text-sm text-muted">{r.label}:</dt>
                <dd className="font-serif text-xl font-bold text-gold">{r.value}</dd>
              </div>
            ))}
          </dl>
          {s.note && <p className="mt-2 text-xs text-muted">{s.note}</p>}
        </Card>
      );
    case "daily":
      return (
        <Card title={s.label} icon="🗓️" more={s.studyRef ? <Link href={studyHref(s.studyRef)}>ללימוד {s.display} ←</Link> : <a href={s.url} target="_blank" rel="noreferrer">ב-Sefaria ←</a>}>
          <p className="font-serif text-2xl font-bold text-gold">{s.display}</p>
          <p className="mt-1 text-xs text-muted">לפי לוח הלימוד של Sefaria להיום</p>
        </Card>
      );
    case "word":
      return (
        <Card title={`המילה "${s.word}" במילונים`} icon="🔤">
          <ul className="space-y-3">
            {s.entries.map((e, i) => (
              <li key={i}>
                <p>
                  <b className="font-serif text-lg">{e.headword}</b> <span className="text-xs text-muted">{e.lexicon}</span>
                </p>
                <p className="text-sm leading-relaxed" dir="auto">{e.definitions.slice(0, 3).join(" · ")}</p>
              </li>
            ))}
          </ul>
        </Card>
      );
    case "sources":
      return (
        <Card title={s.title} icon="📚">
          <ol className="space-y-2">
            {s.items.map((it, i) => (
              <li key={i} className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-serif text-gold">{toHebrewNumeral(i + 1, false)}.</span>
                <Link href={studyHref(it.ref)} className="font-semibold hover:text-gold hover:underline">
                  {it.heRef}
                </Link>
                <span className="text-sm text-muted">— {it.label}</span>
              </li>
            ))}
          </ol>
          {s.note && <p className="mt-2 text-xs text-muted">{s.note}</p>}
        </Card>
      );
    case "search":
      return (
        <Card title={s.exact ? `איפה כתוב "${s.query}"` : `"${s.query}" בספרייה`} icon="🔎" more={<Link href={`/search?q=${encodeURIComponent(s.query)}${s.exact ? "&exact=1" : ""}`}>לכל {s.total.toLocaleString("he-IL")} התוצאות ←</Link>}>
          <ul className="space-y-3">
            {s.hits.map((h) => (
              <li key={h.ref}>
                {h.studyRef ? (
                  <Link href={studyHref(h.studyRef)} className="text-sm font-semibold hover:text-gold">
                    {h.heRef}
                  </Link>
                ) : (
                  <a href={h.sefariaUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold hover:text-gold">
                    {h.heRef}
                  </a>
                )}
                {h.snippet && <p className="search-snippet mt-1 font-serif leading-relaxed" dangerouslySetInnerHTML={{ __html: h.snippet }} />}
              </li>
            ))}
          </ul>
        </Card>
      );
  }
}
