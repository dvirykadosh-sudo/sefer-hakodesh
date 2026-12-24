"use client";

import BookCover from "@/components/ui/BookCover";
import { findBook } from "@/lib/catalog";
import Icon from "@/components/ui/Icon";
import Link from "next/link";
import FamilyCircle from "./FamilyCircle";
import { useMemo, useState } from "react";
import { BOOKS, CORPUS_LABELS, CORPUS_STYLE } from "@/lib/catalog";
import { avotChapterForShabbat, bavliFrom, createPlan, deletePlan, nextShabbat, parashaUnits, PLAN_TEMPLATES, planProgress, plansStore, planToIcs, setPlanPace, shnayimMikraPlan, skipToday, TEHILLIM_MONTH, toggleManual, unitHref, unitLabel, unitsForBooks, type Plan } from "@/lib/plans";
import { downloadText } from "@/lib/browser-tools";
import { toast } from "@/lib/toast";
import { settingsStore } from "@/lib/reader";
import { useClientValue } from "@/lib/local-store";
import { PARASHOT } from "@/data/parashot";
import { perDayForDeadline } from "@/lib/progress-extras";
import { dayKey } from "@/lib/stats";
import { useEffect } from "react";
import { statsStore, type StudyStats } from "@/lib/stats";
import { heRefFromUrl, studyHref } from "@/lib/refs";
import { burstConfetti } from "@/components/fun/confetti";

const fmtDate = (k: string) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Intl.DateTimeFormat("he", { day: "numeric", month: "long" }).format(new Date(y, m - 1, d));
};

export default function PlansClient() {
  const plans = plansStore.use();
  const stats = statsStore.use();
  const [custom, setCustom] = useState<{ q: string; books: string[]; perDay: number; title: string; until: string }>({ q: "", books: [], perDay: 1, title: "", until: "" });
  const [parasha, setParasha] = useState(0);
  const [dafRef, setDafRef] = useState<string | null>(null);
  const avot = useClientValue(() => {
    const sh = nextShabbat();
    return { ch: avotChapterForShabbat(sh), date: sh.toLocaleDateString("he-IL", { day: "numeric", month: "long" }) };
  }, null);
  // פרשת השבוע מלוח Sefaria (אם יש רשת) — כברירת מחדל לתוכנית הפרשה
  useEffect(() => {
    fetch("/api/daily")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { items?: { titleEn: string; displayHe: string }[] } | null) => {
        const daf = (d as { dafYomi?: { studyRef?: string | null } } | null)?.dafYomi?.studyRef;
        if (daf) setDafRef(daf);
        const he = d?.items?.find((i) => i.titleEn === "Parashat Hashavua")?.displayHe?.replace(/^פרשת\s+/, "").split(/[-–]/)[0].trim();
        const i = PARASHOT.findIndex((p) => p.he === he);
        if (i >= 0) setParasha(i);
      })
      .catch(() => {});
  }, []);
  const matches = useMemo(() => {
    const q = custom.q.trim();
    if (!q) return [];
    return BOOKS.filter((b) => (b.he.includes(q) || b.en.toLowerCase().includes(q.toLowerCase()) || b.aliases?.some((a) => a.includes(q))) && !custom.books.includes(b.en)).slice(0, 8);
  }, [custom.q, custom.books]);
  const customUnits = unitsForBooks(custom.books).length;
  const deadlinePerDay = custom.until ? perDayForDeadline(customUnits, dayKey(), custom.until) : null;

  const start = (input: Parameters<typeof createPlan>[0], e: React.MouseEvent) => {
    createPlan(input);
    burstConfetti(e.clientX, e.clientY, 30);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <header className="animate-fade-up">
        <h1 className="mt-3 font-serif text-5xl font-bold sm:text-6xl">תוכניות לימוד</h1>
        <p className="mt-3 max-w-2xl text-xl leading-relaxed text-muted">
          בחרו יעד, ואנחנו נחלק אותו לימים. ההתקדמות נספרת אוטומטית מכל פרק או דף שתסיימו במסך הלימוד; אפשר גם לסמן ידנית מה שלמדתם בספר.
        </p>
      </header>

      {plans.length > 0 && (
        <section className="space-y-4">
          {plans.map((p) => (
            <PlanCard key={p.id} plan={p} stats={stats} />
          ))}
        </section>
      )}

      <section>
        <h2 className="mb-3 font-serif text-2xl font-bold">תוכניות מוכנות</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PLAN_TEMPLATES.map((t, i) => {
            const units = (t.units ?? unitsForBooks(t.books)).length;
            const active = plans.some((p) => p.title === t.title && !planProgress(p, stats).complete);
            return (
              <div key={t.id} className="flex flex-col rounded-2xl border border-line bg-surface p-5" style={{ ["--i" as string]: i }}>
                <div className="flex items-start gap-4">
                  <PlanCover books={t.books} emoji={t.emoji} />
                  <h3 className="font-serif text-2xl font-bold leading-tight">{t.title}</h3>
                </div>
                <p className="mt-1 flex-1 text-sm text-muted">{t.description}</p>
                <p className="mt-2 text-xs text-muted">
                  {units} יחידות · {Math.ceil(units / t.perDay)} ימים
                </p>
                <button
                  disabled={active}
                  onClick={(e) => start({ title: t.title, emoji: t.emoji, books: t.books, perDay: t.perDay, units: t.units }, e)}
                  className="press mt-3 rounded-lg bg-accent py-2 text-sm font-bold text-bg shadow disabled:bg-line disabled:text-ink disabled:shadow-none"
                >
                  {active ? "✓ פעילה" : "מתחילים היום"}
                </button>
              </div>
            );
          })}
          <div className="flex flex-col rounded-2xl border border-line bg-surface p-5" data-tehillim-month>
            <p className="text-3xl text-accent"><Icon name="calendar" /></p>
            <h3 className="mt-2 font-serif text-xl font-bold">תהילים לפי ימי החודש</h3>
            <p className="mt-1 flex-1 text-sm text-muted">החלוקה המסורתית ל-30 ימי החודש העברי (פרק קי״ט מתחלק בין כ״ה לכ״ו; בחודש חסר אומרים בכ״ט גם את של ל׳). מתחדשת כל חודש.</p>
            <button
              disabled={plans.some((p) => p.hebrewMonthDays)}
              onClick={(e) => start({ title: "תהילים לפי ימי החודש", emoji: "📅", books: [], perDay: 5, units: [...new Set(TEHILLIM_MONTH.flat())], hebrewMonthDays: TEHILLIM_MONTH }, e)}
              className="press mt-3 rounded-lg bg-accent py-2 text-sm font-bold text-bg shadow disabled:bg-line disabled:text-ink disabled:shadow-none"
            >
              {plans.some((p) => p.hebrewMonthDays) ? "✓ פעילה" : "מתחילים"}
            </button>
          </div>
          <div className="flex flex-col rounded-2xl border border-line bg-surface p-5" data-dafyomi-plan>
            <p className="text-3xl text-accent"><Icon name="book" /></p>
            <h3 className="mt-2 font-serif text-xl font-bold">הדף היומי — מהדף של היום</h3>
            <p className="mt-1 flex-1 text-sm text-muted">
              מצטרפים למחזור העולמי מהדף של היום ועד סוף הש״ס, דף (שני עמודים) ביום.
              {dafRef ? ` היום: ${unitLabel(dafRef)}.` : " (הדף של היום נטען מלוח Sefaria — דרוש חיבור.)"}
            </p>
            <button
              disabled={!dafRef || plans.some((p) => p.title === "הדף היומי")}
              onClick={(e) => dafRef && start({ title: "הדף היומי", emoji: "📖", books: [], perDay: 2, units: bavliFrom(dafRef) }, e)}
              className="press mt-3 rounded-lg bg-accent py-2 text-sm font-bold text-bg shadow disabled:bg-line disabled:text-ink disabled:shadow-none"
            >
              {plans.some((p) => p.title === "הדף היומי") ? "✓ פעילה" : dafRef ? `מתחילים (${bavliFrom(dafRef).length} עמודים)` : "טוען…"}
            </button>
          </div>
          <div className="flex flex-col rounded-2xl border border-line bg-surface p-5" data-avot-shabbat>
            <p className="text-3xl text-accent"><Icon name="leaf" /></p>
            <h3 className="mt-2 font-serif text-xl font-bold">פרקי אבות בשבתות הקיץ</h3>
            <p className="mt-1 flex-1 text-sm text-muted">
              {avot?.ch
                ? `בשבת הקרובה (${avot.date}) לומדים פרק ${["א", "ב", "ג", "ד", "ה", "ו"][avot.ch - 1]}.`
                : avot
                  ? "עכשיו לא עונת פרקי אבות — לומדים מהשבת שאחרי פסח ועד ראש השנה."
                  : ""}{" "}
              <span className="text-xs">(פרק לשבת ברצף, כמנהג ארץ ישראל; בשבתות האחרונות של אלול יש שנוהגים לכפול פרקים.)</span>
            </p>
            {avot?.ch && (
              <Link href={studyHref(`Pirkei_Avot.${avot.ch}`)} className="press mt-3 rounded-lg bg-accent py-2 text-center text-sm font-bold text-bg shadow">
                לפרק של השבת ←
              </Link>
            )}
          </div>
          <div className="flex flex-col rounded-2xl border border-line bg-surface p-5 sm:col-span-2 lg:col-span-3" data-parasha-plan>
            <p className="text-3xl text-accent"><Icon name="scroll" /></p>
            <h3 className="mt-2 font-serif text-xl font-bold">חומש עם רש״י — לפי הפרשה</h3>
            <p className="mt-1 flex-1 text-sm text-muted">פרקי הפרשה, פרק ביום — מתאים גם ל״שניים מקרא ואחד תרגום״ (אונקלוס מופיע בחלונית המפרשים).</p>
            <label htmlFor="plan-parasha" className="mt-2 text-xs font-semibold text-muted">
              פרשה
            </label>
            <select id="plan-parasha" value={parasha} onChange={(e) => setParasha(+e.target.value)} className="mt-1 rounded-xl border border-line bg-bg px-2 py-1.5 text-sm">
              {PARASHOT.map((p, i) => (
                <option key={p.he} value={i}>
                  {p.he}
                </option>
              ))}
            </select>
            <button
              onClick={(e) => start({ title: `פרשת ${PARASHOT[parasha].he} עם רש״י`, emoji: "📜", books: [], perDay: 1, units: parashaUnits(PARASHOT[parasha]) }, e)}
              className="press mt-3 rounded-lg bg-accent py-2 text-sm font-bold text-bg shadow"
            >
              מתחילים ({parashaUnits(PARASHOT[parasha]).length} פרקים)
            </button>
            <button
              onClick={(e) => {
                const sm = shnayimMikraPlan(PARASHOT[parasha]);
                // תרגום אונקלוס מתחת לכל פסוק — "אחד תרגום"
                settingsStore.set((st) => ({ ...st, targumLine: true }));
                start({ title: `שניים מקרא ואחד תרגום — ${PARASHOT[parasha].he}`, emoji: "📖", books: [], perDay: sm.perDay, units: sm.units }, e);
                toast("כל פסוק פעמיים ואונקלוס פעם — שורת התרגום הופעלה מתחת לכל פסוק", "📖");
              }}
              className="press mt-2 rounded-full border border-accent py-1.5 text-sm font-bold text-accent"
              data-shnayim-mikra
            >
              שניים מקרא ואחד תרגום (עד שבת)
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-line p-5">
        <h2 className="font-serif text-2xl font-bold">תוכנית משלכם</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-muted">ספרים</label>
            <input value={custom.q} onChange={(e) => setCustom((c) => ({ ...c, q: e.target.value }))} placeholder="חפשו ספר: ישעיהו, שבת, משנה פאה…" className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent" />
            {matches.length > 0 && (
              <ul className="mt-1 rounded-xl border border-line bg-surface p-1">
                {matches.map((b) => (
                  <li key={b.en}>
                    <button onClick={() => setCustom((c) => ({ ...c, q: "", books: [...c.books, b.en], title: c.title || b.he }))} className="w-full rounded-lg px-2 py-1 text-start text-sm hover:bg-surface-2">
                      {b.he} <span className="text-xs text-muted">· {CORPUS_LABELS[b.corpus]}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {custom.books.map((en) => (
                <span key={en} className="rounded-lg bg-accent-soft px-2.5 py-0.5 text-sm">
                  {BOOKS.find((b) => b.en === en)?.he}{" "}
                  <button onClick={() => setCustom((c) => ({ ...c, books: c.books.filter((x) => x !== en) }))} aria-label="הסרה" className="text-muted">
                    ✕
                  </button>
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <label className="block">
              <span className="text-xs font-semibold text-muted">שם התוכנית</span>
              <input value={custom.title} onChange={(e) => setCustom((c) => ({ ...c, title: e.target.value.slice(0, 50) }))} className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-muted">
                יחידות ביום: {custom.perDay} {customUnits > 0 && `· ${Math.ceil(customUnits / custom.perDay)} ימים`}
              </span>
              <input type="range" min={1} max={10} value={custom.perDay} onChange={(e) => setCustom((c) => ({ ...c, perDay: +e.target.value, until: "" }))} className="mt-1 w-full accent-[var(--color-accent)]" />
            </label>
            <label className="block" data-deadline>
              <span className="text-xs font-semibold text-muted">או: לסיים עד תאריך</span>
              <input
                type="date"
                min={dayKey()}
                value={custom.until}
                onChange={(e) => {
                  const until = e.target.value;
                  const per = until ? perDayForDeadline(customUnits, dayKey(), until) : null;
                  setCustom((c) => ({ ...c, until, perDay: per ? Math.min(20, per) : c.perDay }));
                }}
                className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-1.5 text-sm"
              />
              {deadlinePerDay !== null && (
                <span className="mt-1 block text-xs text-muted">
                  {deadlinePerDay > 20 ? "היעד צפוף מדי (יותר מ-20 ביום) — בחרו תאריך מאוחר יותר." : `${deadlinePerDay} יחידות ביום כדי לסיים בזמן.`}
                </span>
              )}
            </label>
            <button
              disabled={!custom.books.length || !custom.title.trim()}
              onClick={(e) => {
                start({ title: custom.title.trim(), emoji: "🎯", books: custom.books, perDay: custom.perDay }, e);
                setCustom({ q: "", books: [], perDay: 1, title: "", until: "" });
              }}
              className="press w-full rounded-lg bg-accent py-2 text-sm font-bold text-bg disabled:bg-line disabled:text-ink"
            >
              יצירת התוכנית ({customUnits} יחידות)
            </button>
          </div>
        </div>
      </section>

      <FamilyCircle />
    </main>
  );
}

function PlanCard({ plan, stats }: { plan: Plan; stats: StudyStats }) {
  const pr = planProgress(plan, stats);
  const [showAll, setShowAll] = useState(false);
  const today = new Set(pr.today);
  return (
    <article className="animate-pop rounded-3xl border border-line bg-surface p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-serif text-2xl font-bold">
            <Icon name={plan.emoji} /> {plan.title}
          </h3>
          <p className="text-sm text-muted">
            {plan.hebrewMonthDays ? `יום ${pr.dayNumber} בחודש העברי · ` : ""}
            {!plan.hebrewMonthDays && <>יום {Math.min(pr.dayNumber, pr.totalDays)} מתוך {pr.totalDays}</>} · {pr.doneCount}/{pr.total} ·{" "}
            {pr.complete ? "הושלם" : pr.delta >= 0 ? <span className="text-[var(--c-mishnah)]">בזמן{pr.delta > 0 ? ` (+${pr.delta} מקדימים)` : ""} ✓</span> : <span className="text-[var(--c-bavli)]">{-pr.delta} בפיגור — היום נשלים קצת יותר</span>}
            {!pr.complete && !plan.hebrewMonthDays && ` · סיום צפוי: ${fmtDate(pr.eta)}`}
            {!pr.complete && pr.paceEta && pr.paceEta !== pr.eta && <span data-pace-eta>{` · בקצב שלכם בפועל (${pr.pace} ליום): ${fmtDate(pr.paceEta)}`}</span>}
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          {!pr.complete && (
            <label className="flex items-center gap-1 text-muted" data-pace-edit>
              קצב:
              <select value={plan.perDay} onChange={(e) => setPlanPace(plan.id, +e.target.value)} className="rounded-lg border border-line bg-bg px-1 py-0.5">
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} ביום
                  </option>
                ))}
              </select>
            </label>
          )}
          {!pr.complete && !plan.hebrewMonthDays && (
            <>
              <button
                onClick={() => {
                  skipToday(plan.id);
                  toast("היום סומן כדילוג — הוא לא ייספר בפיגור", "⏭️");
                }}
                disabled={(plan.skipped ?? []).includes(dayKey())}
                className="text-muted hover:text-ink disabled:opacity-40"
                data-skip-day
              >
                דילוג על היום
              </button>
              <button onClick={() => downloadText(planToIcs(plan, stats, dayKey(), location.origin), `sefer-plan-${plan.id}.ics`, "text/calendar")} className="text-muted hover:text-ink" data-plan-ics title="קובץ ICS — ייבוא ל-Google Calendar, Outlook או יומן האייפון">
                ליומן
              </button>
            </>
          )}
          <button onClick={() => confirm(`למחוק את התוכנית "${plan.title}"?`) && deletePlan(plan.id)} className="text-muted hover:text-[var(--c-bavli)]">
            מחיקה
          </button>
        </div>
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-accent transition-all duration-700" style={{ width: `${pr.percent}%` }} />
      </div>
      {pr.complete ? (
        <Link href={`/siyum?title=${encodeURIComponent(plan.title)}&detail=${encodeURIComponent(`${pr.total} יחידות לימוד`)}`} className="press mt-4 inline-block rounded-lg bg-accent px-5 py-2 font-bold text-bg shadow">
          לתעודת הסיום
        </Link>
      ) : (
        <div className="mt-4">
          <p className="mb-2 text-sm font-semibold">להיום:</p>
          <div className="flex flex-wrap gap-2">
            {pr.today.map((u) => (
              <Link key={u} href={studyHref(unitHref(u))} className={`press rounded-2xl border px-4 py-2 font-semibold ${pr.done.has(u) ? "border-[var(--c-mishnah)] opacity-70" : "border-accent bg-accent-soft"}`}>
                {pr.done.has(u) ? "✓ " : ""}
                {unitLabel(u)} ←
              </Link>
            ))}
          </div>
        </div>
      )}
      <button onClick={() => setShowAll((s) => !s)} className="mt-4 text-xs font-semibold text-accent hover:underline">
        {showAll ? "הסתרת המפה" : `מפת כל ${pr.total} היחידות`}
      </button>
      {showAll && (
        <div className="mt-2 flex flex-wrap gap-1">
          {plan.units.map((u) => {
            const done = pr.done.has(u);
            const auto = !!stats.refs[u]?.completedAt;
            return (
              <button
                key={u}
                onClick={() => !auto && toggleManual(plan.id, u)}
                title={`${unitLabel(u)}${done ? (auto ? " — נלמד באתר" : " — סומן ידנית (לחצו לביטול)") : " — לחצו לסימון שלמדתם"}`}
                className={`h-6 min-w-6 rounded-md px-1 text-[10px] transition ${done ? "bg-[var(--c-mishnah)] text-bg" : today.has(u) ? "border border-accent bg-accent-soft" : "bg-surface-2 text-muted"}`}
              >
                {u.split(".").pop()}
              </button>
            );
          })}
        </div>
      )}
    </article>
  );
}

/** כריכת הספר הראשון בתוכנית; בלי ספר מוכר, אייקון */
function PlanCover({ books, emoji }: { books: string[]; emoji: string }) {
  const b = findBook(books[0] ?? "");
  if (!b) return <span className="text-3xl text-accent"><Icon name={emoji} /></span>;
  return <span aria-hidden className="mini-cover block"><BookCover en={b.en} he={b.he} corpus={b.corpus} group={b.group} /></span>;
}
