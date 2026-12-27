import { creditName } from "@/lib/feedback";
import Icon from "@/components/ui/Icon";
import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { totpOn } from "@/lib/totp";
import { checkChain } from "@/lib/audit";
import { adminMode, isAdmin } from "@/lib/admin-auth";
import { getAllDisputesAdmin } from "@/lib/disputes-server";
import { studyHref } from "@/lib/refs";
import type { ValidationResult } from "@/lib/dispute-validate";
import { WebVitalsPanel } from "@/components/pwa/WebVitals";
import BulkDisputes from "@/components/admin/BulkDisputes";
import AdminLogin from "@/components/admin/AdminLogin";
import { CloseReportButton, DeleteDisputeButton, DisputeMeta, ImportDisputes, LogoutButton, RejectButton, RestoreDisputeButtons, VerifyReport } from "@/components/admin/AdminActions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "לוח העורך", robots: { index: false } };

export default async function AdminPage() {
  const mode = adminMode();
  if (!(await isAdmin())) {
    return (
      <main className="px-4 py-16">
        <AdminLogin disabled={mode === "disabled"} code2={totpOn()} />
      </main>
    );
  }
  const [pending, recent, allDisputes, reports, audit] = await Promise.all([
    prisma.suggestion.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "asc" } }),
    prisma.suggestion.findMany({ where: { status: { not: "PENDING" } }, orderBy: { reviewedAt: "desc" }, take: 8 }),
    getAllDisputesAdmin(),
    prisma.report.findMany({ where: { status: "OPEN" }, orderBy: { createdAt: "asc" } }),
    prisma.auditLog.findMany({ orderBy: { at: "desc" }, take: 30, select: { id: true, at: true, summary: true } }),
  ]);
  const chain = await checkChain();
  const disputes = allDisputes.filter((d) => !d.hidden);
  const hiddenOnes = allDisputes.filter((d) => d.hidden);
  const fmt = new Intl.DateTimeFormat("he-IL", { dateStyle: "medium", timeStyle: "short" });

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-4xl font-bold">לוח העורך</h1>
          {mode === "open-dev" && <p className="mt-1 rounded-lg bg-accent-soft px-3 py-1 text-xs">מצב פיתוח: אין ADMIN_PASSWORD, ולכן העריכה פתוחה. בייצור היא תיחסם עד שתוגדר סיסמה.</p>}
        </div>
        <div className="flex items-center gap-3">
          <Link href="/admin/disputes/new" className="press rounded-lg bg-accent px-4 py-2 text-sm font-bold text-bg shadow">
            + מחלוקת חדשה
          </Link>
          {mode === "password" && <LogoutButton />}
        </div>
      </header>

      <WebVitalsPanel />

      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-2xl font-bold">הצעות ממתינות ({pending.length})</h2>
          <p className="flex gap-2 text-sm" data-suggestions-export>
            ייצוא:
            <a href="/api/admin/suggestions/export?format=json&status=ALL" className="font-semibold text-accent underline">
              JSON (הכול)
            </a>
            <a href="/api/admin/suggestions/export?format=csv&status=ALL" className="font-semibold text-accent underline">
              CSV (הכול)
            </a>
            <a href="/api/admin/suggestions/export?format=csv" className="font-semibold text-accent underline">
              CSV (ממתינות)
            </a>
          </p>
        </div>
        {pending.length === 0 ? (
          <p className="rounded-2xl border border-line p-6 text-center text-muted">אין הצעות ממתינות</p>
        ) : (
          <ul className="space-y-3">
            {pending.map((s) => {
              const v = s.validation ? (JSON.parse(s.validation) as ValidationResult) : null;
              const errors = v?.checks.filter((c) => c.level === "error").length ?? 0;
              const warns = v?.checks.filter((c) => c.level === "warn").length ?? 0;
              return (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4">
                  <div>
                    <p className="font-semibold">{s.topic}</p>
                    <p className="text-xs text-muted">
                      {s.heRef} · קטע {s.segment} · {s.authorName} · {fmt.format(s.createdAt)} {s.disputeId && "· תיקון למחלוקת קיימת"}
                    </p>
                    <p className="mt-1 text-xs">{v ? (errors ? `✗ ${errors} שגיאות במקורות` : warns ? `${warns} אזהרות` : "✓ המקורות אומתו") : "לא אומת (Sefaria לא הייתה זמינה)"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/admin/suggestions/${s.id}`} className="press rounded-lg bg-accent px-3 py-1 text-xs font-semibold text-bg">
                      בדיקה ואישור
                    </Link>
                    <RejectButton id={s.id} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {recent.length > 0 && (
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer text-muted">החלטות אחרונות</summary>
            <ul className="mt-2 space-y-1">
              {recent.map((s) => (
                <li key={s.id}>
                  {s.status === "APPROVED" ? <Icon name="checkCircle" /> : <Icon name="close" />} {s.topic} — {s.authorName}
                  {s.reviewNote && <span className="text-muted"> ({s.reviewNote})</span>}
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      {reports.length > 0 && (
        <section data-reports>
          <h2 className="mb-3 font-serif text-2xl font-bold">דיווחי טעויות ({reports.length})</h2>
          <ul className="space-y-2">
            {reports.map((r) => (
              <li key={r.id} className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-line bg-surface p-4">
                <div className="min-w-0">
                  {r.disputeId === "a11y" || r.disputeId === "bug" || r.disputeId === "page" ? (
                    <span className="font-semibold"><Icon name={r.disputeId === "bug" ? "warning" : r.disputeId === "page" ? "note" : "access"} /> {r.topic}</span>
                  ) : (
                    <Link href={`/admin/disputes/${r.disputeId}`} className="font-semibold hover:underline">
                      {r.topic}
                    </Link>
                  )}
                  <p className="mt-1 whitespace-pre-wrap text-sm">{r.text}</p>
                  <p className="mt-1 text-xs text-muted">
                    {fmt.format(r.createdAt)}
                    {r.contact ? ` · ליצירת קשר: ${r.contact}` : ""}
                  </p>
                </div>
                <span className="flex gap-2">{r.disputeId === "page" && creditName(r.text) && <CloseReportButton id={r.id} thanks />}<CloseReportButton id={r.id} /></span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <VerifyReport />

      <section>
        <h2 className="mb-3 font-serif text-2xl font-bold">כל המחלוקות ({disputes.length})</h2>
        <div className="mb-3">
          <ImportDisputes />
        </div>
        <BulkDisputes items={disputes.map((d) => ({ id: d.id, topic: d.topic, heRef: d.heRef }))} />
        <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
          {disputes.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <div className="min-w-0">
                <Link href={studyHref(`${d.ref}.${d.segment}`)} className="font-medium hover:underline">
                  {d.topic}
                </Link>
                <p className="text-xs text-muted">
                  {d.heRef} · קטע {d.segment} · {d.positions.length} שיטות {d.origin === "COMMUNITY" && `· ${d.credit ?? "קהילה"}`}
                  {d.publishAt && new Date(d.publishAt) > new Date() ? ` · יפורסם ${fmt.format(new Date(d.publishAt))}` : ""}
                </p>
                <DisputeMeta id={d.id} note={d.internalNote} publishAt={d.publishAt} featuredOn={d.featuredOn} />
              </div>
              <div className="flex items-center gap-3">
                <Link href={`/admin/disputes/${d.id}`} className="text-xs font-semibold text-accent hover:underline">
                  עריכה
                </Link>
                <DeleteDisputeButton id={d.id} topic={d.topic} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      {hiddenOnes.length > 0 && (
        <section data-hidden-disputes>
          <h2 className="mb-3 font-serif text-2xl font-bold">מוסתרות ({hiddenOnes.length})</h2>
          <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
            {hiddenOnes.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <span>
                  {d.topic} <span className="text-xs text-muted">· {d.heRef}</span>
                </span>
                <RestoreDisputeButtons id={d.id} topic={d.topic} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section data-audit-log>
        <h2 className="mb-3 font-serif text-2xl font-bold">יומן פעולות</h2>
        {chain && <p role="status" className={`mb-3 text-sm ${chain.ok ? "text-muted" : "font-bold"}`}>{chain.ok ? `כל ${chain.n} הרישומים החתומים שלמים.` : `רישום ${chain.bad} שונה או נמחק אחרי שנכתב. כדאי לבדוק מי ניגש למסד.`}</p>}
        {audit.length === 0 ? (
          <p className="text-sm text-muted">עדיין אין פעולות ביומן.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {audit.map((a) => (
              <li key={a.id}>
                <span className="text-xs text-muted">{fmt.format(a.at)}</span> — {a.summary}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
