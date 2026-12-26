"use client";

import { Desk, FieldRing, HourWave, MonthVs, Peaks, ProfileCard, ReviewDeck, YearReel } from "./MePlus";
import { askSure, sure } from "@/lib/sure";
import PageScene from "@/components/ui/PageScene";
import { countOf } from "@/lib/count";
import NoteText from "@/components/ui/NoteText";
import BookCover from "@/components/ui/BookCover";
import Icon from "@/components/ui/Icon";
import Link from "next/link";
import EmptyState from "@/components/ui/EmptyState";
import TodayCard from "./TodayCard";
import TransferCard from "./TransferCard";
import { useEffect, useMemo, useRef, useState } from "react";
import { hourProfile, monthlyReport, resetStats, statsStore, statsToCsv, studiedOnDay, summarize } from "@/lib/stats";
import { toast } from "@/lib/toast";
import { completedBooks, planProgress, plansStore } from "@/lib/plans";
import { highlightLabel, notesStore, notesToMarkdown, HIGHLIGHT_COLORS, settingsStore } from "@/lib/reader";
import { learningStreak } from "@/lib/progress";
import { downloadText } from "@/lib/browser-tools";
import { useClientValue } from "@/lib/local-store";
import { DEFAULT_REMINDER_TEXT, notificationsSupported, reminderIcs, reminderStore, reminderText, requestNotificationPermission } from "@/lib/reminders";
import { CORPUS_LABELS, CORPUS_STYLE, type Corpus } from "@/lib/catalog";
import { heRefFromUrl, studyHref } from "@/lib/refs";
import BookmarksHistory from "./BookmarksHistory";
import AchievementsCard from "./AchievementsCard";
import MyGrowth from "./MyGrowth";
import MeExtras from "./MeExtras";
import MeStudyExtras from "./MeStudyExtras";
import { backupDue, lastBackupStore } from "@/lib/study-extras";
import { mergeBackupValue, noteTags } from "@/lib/progress-extras";
import { bookmarksStore } from "@/lib/bookmarks";
import { noteMatches, parseNoteQuery } from "@/lib/reading-tools";
import { renderShareImage, shareOrDownload } from "@/lib/browser-tools";

const WEEKDAYS = ["א", "ב", "ג", "ד", "ה", "ו", "ש"];

function Stat({ icon, value, label }: { icon: string; value: string | number; label: string }) {
  return (
    <div className="border-t-2 border-ink pt-3">
      <p className="font-serif text-4xl font-bold">{value}</p>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
        <Icon name={icon} /> {label}
      </p>
    </div>
  );
}

function Card({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="animate-fade-up min-w-0 rounded-3xl border border-line bg-surface p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-serif text-xl font-bold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export default function MeClient({ art }: { art: [string, string, string][] }) {
  const stats = statsStore.use();
  const plans = plansStore.use();
  const notes = notesStore.use();
  const reminder = reminderStore.use();
  const bookmarkCount = bookmarksStore.use().length;
  const lastBackup = lastBackupStore.use();
  const noteValues = Object.values(notes);
  const writtenNotes = noteValues.filter((n) => n.note).length;
  const highlights = noteValues.filter((n) => n.color).length;
  const [heatWeeks, setHeatWeeks] = useState(53);
  const heat = useRef<HTMLDivElement>(null);
  const [pickedDay, setPickedDay] = useState<string | null>(null);
  const dayItems = useMemo(() => (pickedDay ? studiedOnDay(stats, pickedDay) : []), [stats, pickedDay]);
  const hoursP = useMemo(() => hourProfile(stats), [stats]);
  const months = useMemo(() => [...new Set([...Object.keys(stats.minutes), ...Object.keys(stats.segments)].map((d) => d.slice(0, 7)))].sort().reverse(), [stats]);
  const [month, setMonth] = useState("");
  const sum = useMemo(() => summarize(stats, heatWeeks), [stats, heatWeeks]);
  const streak = useClientValue(learningStreak, { streak: 0, learnedToday: false, week: [] as boolean[] });
  const books = useMemo(() => completedBooks(stats), [stats]);
  const [noteFilter, setNoteFilter] = useState("");
  const [notePeriod, setNotePeriod] = useState(0);
  const [noteWritten, setNoteWritten] = useState(false);
  const [noteTag, setNoteTag] = useState<string | null>(null);
  const [noteColor, setNoteColor] = useState<string | null>(null);
  const allTags = useMemo(() => {
    const m = new Map<string, number>();
    for (const n of Object.values(notes)) for (const t of noteTags(n.note)) m.set(t, (m.get(t) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20);
  }, [notes]);
  const [perm, setPerm] = useState<string>("");
  const canNotify = useClientValue(notificationsSupported, false);
  const noteQ = parseNoteQuery(noteFilter);
  const noteList = Object.values(notes)
    .filter((n) => !noteFilter.trim() || noteMatches(n, noteQ))
    .filter((n) => !notePeriod || n.updatedAt >= Date.now() - notePeriod * 86_400_000)
    .filter((n) => !noteWritten || !!n.note?.trim())
    .filter((n) => !noteTag || noteTags(n.note).includes(noteTag))
    .filter((n) => !noteColor || n.color === noteColor)
    .sort((a, b) => b.updatedAt - a.updatedAt);
  const maxDay = Math.max(1, ...sum.heatmap.map((d) => d.segments));
  const hours = Math.floor(sum.totalMinutes / 60);
  const fresh = !sum.totalSegments && !sum.totalMinutes && !noteValues.length && !bookmarkCount && !plans.length;

  // שבועות לעמודות (ראשון בראש העמודה)
  const weeks: (typeof sum.heatmap)[] = [];
  for (let i = 0; i < sum.heatmap.length; i += 7) weeks.push(sum.heatmap.slice(i, i + 7));

  // הימים האחרונים בקצה: מתחילים מהם
  useEffect(() => { if (heat.current) heat.current.scrollLeft = 9999; }, [heatWeeks, fresh]);

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <PageScene name="desk" />
      <header className="animate-fade-up">
        <h1 className="font-serif text-5xl font-bold sm:text-6xl">הלימוד שלי</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">הכול נשמר בדפדפן שלך בלבד — בלי הרשמה ובלי מעקב. אפשר לגבות ולשחזר בתחתית הדף.</p>
        <button
          type="button"
          hidden={fresh}
          className="press mt-3 rounded-lg border border-line px-3 py-1.5 text-sm hover:border-accent"
          data-me-share-image
          onClick={async () => {
            try {
              const lines = [
                `${streak.streak} ימי רצף`,
                `${hours ? `${hours} שעות ו-${sum.totalMinutes % 60} דקות` : `${sum.totalMinutes} דקות`} לימוד`,
                `${sum.totalSegments.toLocaleString("he-IL")} קטעים`,
                `${sum.refsCompleted} פרקים ודפים הושלמו`,
                books.length ? `ספרים שהושלמו: ${books.slice(0, 4).map((b) => b.book.he).join(", ")}` : "",
              ].filter(Boolean);
              const theme = document.documentElement.dataset.theme ?? "day";
              const blob = await renderShareImage({ html: lines.join(" · "), heRef: "הלימוד שלי", subtitle: new Date().toLocaleDateString("he-IL", { dateStyle: "long" }), theme });
              const r = await shareOrDownload(blob, "my-learning.png", "הלימוד שלי");
              toast(r === "shared" ? "שותף" : "התמונה ירדה למחשב", "🖼️");
            } catch {
              toast("לא הצלחנו ליצור תמונה — נסו שוב", "😕");
            }
          }}
        >
          הלימוד שלי כתמונת שיתוף
        </button>
      </header>
      <div className="flex flex-wrap items-center justify-between gap-6"><ProfileCard art={art} /><YearReel /></div>
      <TodayCard />
      <Desk />
      <ReviewDeck />

      {fresh ? (
        <EmptyState title="מתחילים ללמוד, והדף הזה יתמלא" steps={[
          { href: "/study/Genesis.1", icon: "book", title: "בראשית פרק א׳", text: "עם רש״י ושאר המפרשים" },
          { href: "/plans", icon: "target", title: "תוכנית לימוד", text: "יעד שמתחלק לימים, עם מעקב" },
          { href: "/halacha", icon: "scroll", title: "ההלכה היומית", text: "כמה דקות ביום" },
        ]}>
          <p>רצף הימים, זמן הלימוד, הפרקים שסיימתם, ההערות והסימניות נרשמים כאן מעצמם.</p>
        </EmptyState>
      ) : (
      <div className="grid grid-cols-2 gap-x-6 gap-y-8 py-4 sm:grid-cols-3 lg:grid-cols-6" data-me-totals>
        <Stat icon="🔥" value={streak.streak} label={streak.learnedToday ? "ימי רצף (כולל היום)" : "ימי רצף — למדו היום!"} />
        <Stat icon="⏱️" value={hours ? `${hours}:${String(sum.totalMinutes % 60).padStart(2, "0")}` : sum.totalMinutes} label={hours ? "שעות לימוד" : "דקות לימוד"} />
        <Stat icon="📖" value={sum.totalSegments} label="קטעים שנלמדו" />
        <Stat icon="✅" value={sum.refsCompleted} label="פרקים ודפים שהושלמו" />
        <Stat icon="📝" value={`${writtenNotes} · ${highlights}`} label="הערות · הדגשות" />
        <Stat icon="🔖" value={bookmarkCount} label="סימניות" />
      </div>
      )}

      {!fresh && (<>
      <Card title="החודש מול החודש הקודם"><MonthVs stats={stats} /></Card>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card
          title={heatWeeks === 12 ? "12 השבועות האחרונים" : "השנה האחרונה"}
          action={
            <span className="flex flex-wrap items-center gap-2 text-xs">
              <button onClick={() => setHeatWeeks((w) => (w === 12 ? 53 : 12))} className="press rounded-lg border border-line px-2.5 py-0.5 hover:border-accent" aria-pressed={heatWeeks === 53}>
                {heatWeeks === 12 ? "שנה שלמה" : "12 שבועות"}
              </button>
              <button
                onClick={() => {
                  downloadText(statsToCsv(stats), "my-study-days.csv", "text/csv");
                  toast("קובץ CSV ירד", "⬇️");
                }}
                className="press rounded-lg border border-line px-2.5 py-0.5 hover:border-accent"
              >
                CSV 
              </button>
              <button
                onClick={async () => {
                  if (await sure("לאפס את הסטטיסטיקה (דקות, קטעים, פרקים שהושלמו)? הערות, סימניות, תוכניות ודף המקורות יישארו.")) {
                    resetStats();
                    toast("הסטטיסטיקה אופסה", "↺");
                  }
                }}
                className="press rounded-lg border border-line px-2.5 py-0.5 text-muted hover:border-accent hover:text-ink"
              >
                איפוס
              </button>
            </span>
          }
        >
          <div ref={heat} tabIndex={0} role="group" aria-label="ימי הלימוד" className={`heat flex gap-1 overflow-x-auto pb-1 ${heatWeeks > 12 ? "heat-y" : ""}`} dir="ltr">
            <div className="flex flex-col gap-1 pe-1 text-[10px] text-muted" dir="rtl">
              {WEEKDAYS.map((d) => (
                <span key={d} className="h-4 leading-4">
                  {d}
                </span>
              ))}
            </div>
            {weeks.map((w, i) => (
              <div key={i} className="flex flex-col gap-1">
                {w.map((d) => {
                  const level = d.segments ? Math.ceil((d.segments / maxDay) * 4) : 0;
                  return (
                    <button
                      type="button"
                      tabIndex={-1}
                      key={d.day}
                      onClick={() => setPickedDay((p) => (p === d.day ? null : d.day))}
                      title={`${d.day}: ${d.segments} קטעים${d.minutes ? `, ${d.minutes} דק׳` : ""}`}
                      aria-label={`${d.day}: ${d.segments} קטעים`}
                      className={`h-4 w-4 rounded-[4px] transition ${pickedDay === d.day ? "ring-2 ring-[var(--gold)]" : ""}`}
                      style={{ background: level ? `color-mix(in oklab, #e0ab3e ${22 + level * 19}%, var(--surface-2))` : "var(--surface-2)" }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">
            {sum.bestDay ? `היום הכי פורה: ${sum.bestDay.day} — ${sum.bestDay.segments} קטעים` : "עוד אין נתונים — כל קטע שתלמדו יצבע כאן ריבוע"}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <label htmlFor="day-pick" className="text-muted">
              מה למדתי ביום:
            </label>
            <input id="day-pick" type="date" value={pickedDay ?? ""} onChange={(e) => setPickedDay(e.target.value || null)} className="rounded-lg border border-line bg-bg px-2 py-0.5 text-sm" />
            <span className="text-xs text-muted">(או לחיצה על ריבוע)</span>
          </div>
          {pickedDay && (
            <div className="mt-2 rounded-xl bg-surface-2 p-3 text-sm" aria-live="polite" data-day-detail>
              <p className="font-semibold">
                {pickedDay}: {stats.segments[pickedDay] ?? 0} קטעים{stats.minutes[pickedDay] ? ` · ${stats.minutes[pickedDay]} דקות` : ""}
              </p>
              {dayItems.length ? (
                <ul className="mt-1 flex flex-wrap gap-2">
                  {dayItems.map((x) => (
                    <li key={x.urlRef}>
                      <Link href={studyHref(x.urlRef)} className="text-accent hover:underline">
                        {x.heRef}
                      </Link>
                      <span className="text-xs text-muted"> ({x.kind === "completed" ? "הושלם" : x.kind === "started" ? "התחלתם" : "חזרתם"})</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-muted">לא נרשמו פרקים ביום הזה.</p>
              )}
            </div>
          )}
        </Card>

        <Card title="לפי תחום">
          <FieldRing stats={stats} />
          {sum.byCorpus.length === 0 ? (
            <p className="text-sm text-muted">עוד לא למדתם — התחילו מהספרייה.</p>
          ) : (
            <ul className="space-y-2">
              {sum.byCorpus.map((c) => (
                <li key={c.corpus}>
                  <div className="flex justify-between text-sm">
                    <span>
                      {c.corpus === "OTHER" ? "אחר" : CORPUS_LABELS[c.corpus as Corpus]}
                    </span>
                    <span className="text-muted">
                      {c.refs} נלמדו · {c.completed} הושלמו
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-2">
                    <div className="h-full rounded-full" style={{ width: `${(c.refs / Math.max(1, sum.refsStudied)) * 100}%`, background: c.corpus === "OTHER" ? "var(--muted)" : CORPUS_STYLE[c.corpus as Corpus].color }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="באיזו שעה אני לומד">
          {hoursP.peak === null ? (
            <p className="text-sm text-muted">השעות יימדדו מעכשיו — כל דקת לימוד נרשמת לפי השעה ביום.</p>
          ) : (
            <>
              <HourWave hours={hoursP.hours} peak={hoursP.peak} />
              <div className="mt-1 flex justify-between text-[10px] text-muted" dir="ltr">
                <span>0</span>
                <span>6</span>
                <span>12</span>
                <span>18</span>
                <span>23</span>
              </div>
              <p className="mt-2 text-sm">
                השעה הפורייה: <b className="text-gold">{hoursP.peak}:00–{hoursP.peak + 1}:00</b>
              </p>
            </>
          )}
        </Card>
        <Card title="דוח חודשי">
          {months.length === 0 ? (
            <p className="text-sm text-muted">אחרי שתלמדו, אפשר יהיה להוריד כאן דוח לכל חודש.</p>
          ) : (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <label htmlFor="month-pick" className="text-muted">
                חודש:
              </label>
              <select id="month-pick" value={month || months[0]} onChange={(e) => setMonth(e.target.value)} className="rounded-lg border border-line bg-bg px-2 py-1">
                {months.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  const m = month || months[0];
                  downloadText(monthlyReport(stats, m), `study-report-${m}.md`);
                  toast("הדוח ירד", "⬇️");
                }}
                className="press rounded-lg bg-accent px-4 py-1 font-semibold text-bg"
              >
                הורדת הדוח 
              </button>
            </div>
          )}
          <p className="mt-2 text-xs text-muted">קובץ Markdown: ימי לימוד, דקות, קטעים, מה הושלם ופירוט לפי יום.</p>
        </Card>
      </div>

      <Card
        title="התוכניות שלי"
        action={
          <Link href="/plans" className="text-sm font-semibold text-accent hover:underline">
            {plans.length ? "ניהול ותוכנית חדשה ←" : "בחירת תוכנית ←"}
          </Link>
        }
      >
        {plans.length === 0 ? (
          <p className="text-sm text-muted">אין עדיין תוכנית. תהילים בחודש? חומש בחצי שנה? מסכת ברכות עמוד ביום? בחרו אחת ונבנה לכם לוח זמנים.</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {plans.map((p) => {
              const pr = planProgress(p, stats);
              return (
                <li key={p.id} className="rounded-2xl bg-surface-2/60 p-4">
                  <p className="flex items-center justify-between font-semibold">
                    <span>
                      <Icon name={p.emoji} /> {p.title}
                    </span>
                    <span className="text-sm text-muted">{pr.percent}%</span>
                  </p>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${pr.percent}%` }} />
                  </div>
                  {!pr.complete && !p.hebrewMonthDays && <Peaks percent={pr.percent} eta={new Date(`${pr.eta}T12:00`).toLocaleDateString("he-IL", { day: "numeric", month: "long", year: "numeric" })} label={p.title} />}
                  {pr.complete ? (
                    <Link href={`/siyum?title=${encodeURIComponent(p.title)}&detail=${encodeURIComponent(`${pr.total} יחידות לימוד`)}`} className="mt-3 inline-block text-sm font-bold text-accent">
                      הושלם! לתעודת הסיום ←
                    </Link>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-1.5 text-sm">
                      <span className="text-xs text-muted">להיום:</span>
                      {pr.today.map((u) => (
                        <Link key={u} href={studyHref(u)} className="press rounded-lg border border-line bg-surface px-2.5 py-0.5 text-xs hover:border-accent">
                          {heRefFromUrl(u)}
                        </Link>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <MyGrowth />

      <AchievementsCard />
      <BookmarksHistory />

      <Card title="סיומים">
        {books.length === 0 && sum.completed.length === 0 ? (
          <p className="text-sm text-muted">כשתסיימו פרק — הוא יופיע כאן. סיום ספר שלם או מסכת מזכה בתעודת סיום</p>
        ) : (
          <>
            {books.length > 0 && (
              <ul className="mb-6 flex flex-wrap gap-x-5 gap-y-6" data-finished-shelf>
                {books.map(({ book, at }) => (
                  <li key={book.en}>
                    <Link href={`/siyum?title=${encodeURIComponent(book.he)}&at=${at}`} className="press block w-28 text-center">
                      <BookCover en={book.en} he={book.he} corpus={book.corpus} group={book.group} />
                      <span className="mt-3 block font-serif font-bold">{book.he}</span>
                      <span className="text-sm text-accent">לתעודה</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <ul className="flex flex-wrap gap-1.5">
              {sum.completed.slice(0, 40).map((c) => (
                <li key={c.urlRef}>
                  <Link href={studyHref(c.urlRef)} className="rounded-lg bg-surface-2 px-2.5 py-0.5 text-xs hover:text-accent">
                    ✓ {c.heRef}
                  </Link>
                </li>
              ))}
              {sum.completed.length > 40 && <li className="text-xs text-muted">ועוד {sum.completed.length - 40}</li>}
            </ul>
          </>
        )}
      </Card>

      <Card
        title={`ההערות שלי (${Object.keys(notes).length})`}
        action={
          Object.keys(notes).length > 0 && (
            <button onClick={() => downloadText(notesToMarkdown(Object.values(notes)), "my-notes.md")} className="text-sm font-semibold text-accent hover:underline">
              ייצוא (Markdown)
            </button>
          )
        }
      >
        {Object.keys(notes).length === 0 ? (
          <p className="text-sm text-muted">במסך הלימוד, בחרו קטע ← הדגשה בצבע או הערה. כל ההערות יתאספו כאן.</p>
        ) : (
          <>
            <input value={noteFilter} onChange={(e) => setNoteFilter(e.target.value)} placeholder='חיפוש בהערות… למשל: אור "ויהי ערב" -חושך ספר:בראשית' aria-label="חיפוש בהערות" className="mb-1 w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent" data-note-search />
            <div className="mb-2 flex flex-wrap items-center gap-3 text-xs text-muted" data-note-advanced>
              <span title="כמה מילים = כולן · &quot;ביטוי&quot; = מדויק · -מילה = בלי · ספר:שם = רק בספר">מילים · &quot;ביטוי&quot; · -בלי · ספר:שם</span>
              <label className="inline-flex items-center gap-1">
                תקופה:
                <select value={notePeriod} onChange={(e) => setNotePeriod(Number(e.target.value))} className="rounded-lg border border-line bg-bg px-1 py-0.5" data-note-period>
                  <option value={0}>הכול</option>
                  <option value={7}>שבוע אחרון</option>
                  <option value={30}>חודש אחרון</option>
                  <option value={365}>שנה אחרונה</option>
                </select>
              </label>
              <label className="inline-flex items-center gap-1">
                <input type="checkbox" checked={noteWritten} onChange={(e) => setNoteWritten(e.target.checked)} data-note-written /> רק עם הערה כתובה
              </label>
              <span aria-live="polite">{countOf(noteList.length, "תוצאות")}</span>
            </div>
            <div className="mb-3 flex flex-wrap items-center gap-1.5 text-xs" data-note-filters>
              {allTags.map(([t, n]) => (
                <button key={t} type="button" aria-pressed={noteTag === t} onClick={() => setNoteTag(noteTag === t ? null : t)} className={`press rounded-lg border px-2 py-0.5 ${noteTag === t ? "border-accent bg-accent-soft font-bold" : "border-line"}`} data-note-tag>
                  #{t} <span className="text-muted">{n}</span>
                </button>
              ))}
              {HIGHLIGHT_COLORS.filter((c) => Object.values(notes).some((n) => n.color === c.id)).map((c) => (
                <button key={c.id} type="button" aria-pressed={noteColor === c.id} aria-label={`רק הדגשות: ${highlightLabel(c.id, settingsStore.get())}`} title={highlightLabel(c.id, settingsStore.get())} onClick={() => setNoteColor(noteColor === c.id ? null : c.id)} className={`h-6 w-6 rounded-full border ${noteColor === c.id ? "border-ink" : "border-transparent"}`} style={{ background: c.css }} />
              ))}
            </div>
            <ul className="space-y-2">
              {noteList.map((n) => (
                <li key={n.ref} className="rounded-e-lg border border-line p-3" style={{ borderInlineStartWidth: 5, borderInlineStartColor: HIGHLIGHT_COLORS.find((c) => c.id === n.color)?.css ?? "var(--line)" }}>
                  <Link href={studyHref(`${n.urlRef}.${n.segment}`)} className="text-sm font-semibold hover:text-accent">
                    {n.heRef}
                  </Link>
                  <p className="text-source mt-1 line-clamp-2 text-sm text-ink/70">{n.excerpt}</p>
                  {n.note && <p className="mt-1 whitespace-pre-wrap text-sm"><Icon name="note" /> <NoteText>{n.note}</NoteText></p>}
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      </>)}

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="תזכורת יומית">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={reminder.enabled}
                onChange={async (e) => {
                  const on = e.target.checked;
                  if (on) setPerm(String(await requestNotificationPermission()));
                  reminderStore.set((s) => ({ ...s, enabled: on }));
                }}
                className="h-4 w-4 accent-[var(--color-accent)]"
              />
              להזכיר לי כל יום בשעה
            </label>
            <input type="time" aria-label="שעת התזכורת" value={reminder.time} onChange={(e) => reminderStore.set((s) => ({ ...s, time: e.target.value || "20:30", lastShown: undefined, shownSlots: undefined }))} className="rounded-lg border border-line bg-bg px-2 py-1" />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm" data-reminder-extra>
            <span className="text-muted">ועוד:</span>
            {(reminder.extraTimes ?? []).map((t, i) => (
              <span key={i} className="inline-flex items-center gap-1">
                <input
                  type="time"
                  aria-label={`תזכורת נוספת ${i + 1}`}
                  value={t}
                  onChange={(e) => reminderStore.set((s) => ({ ...s, extraTimes: (s.extraTimes ?? []).map((x, j) => (j === i ? e.target.value || x : x)), shownSlots: undefined }))}
                  className="rounded-lg border border-line bg-bg px-2 py-0.5"
                />
                <button type="button" onClick={() => reminderStore.set((s) => ({ ...s, extraTimes: (s.extraTimes ?? []).filter((_, j) => j !== i) }))} aria-label={`הסרת תזכורת נוספת ${i + 1}`} className="text-xs text-muted">
                  ✕
                </button>
              </span>
            ))}
            {(reminder.extraTimes ?? []).length < 4 && (
              <button type="button" onClick={() => reminderStore.set((s) => ({ ...s, extraTimes: [...(s.extraTimes ?? []), "07:30"] }))} className="rounded-lg border border-line px-2 py-0.5 text-xs hover:border-accent" data-reminder-add>
                + תזכורת נוספת ביום
              </button>
            )}
          </div>
          <label className="mt-2 block text-sm" data-reminder-text>
            נוסח התזכורת:
            <input
              value={reminder.text ?? ""}
              maxLength={120}
              onChange={(e) => reminderStore.set((s) => ({ ...s, text: e.target.value }))}
              placeholder={DEFAULT_REMINDER_TEXT}
              className="mt-1 w-full rounded-lg border border-line bg-bg px-2 py-1 text-sm outline-none focus:border-accent"
            />
          </label>
          <p className="mt-2 text-xs text-muted">
            {perm === "denied"
              ? "הדפדפן חסם התראות — תופיע תזכורת בתוך האתר בלבד."
              : canNotify
                ? "ההתראה מופיעה כשהאתר פתוח (או מותקן כאפליקציה), ורק אם עוד לא למדתם באותו יום."
                : "הדפדפן לא תומך בהתראות — תופיע תזכורת בתוך האתר."}
          </p>
          <button onClick={() => downloadText(reminderIcs(reminder.time, location.origin, reminderText(reminder)), "limud-yomi.ics", "text/calendar")} className="press mt-3 rounded-lg border border-accent px-4 py-1.5 text-sm font-semibold text-accent">
            הוספה ליומן (עובד גם כשהאתר סגור)
          </button>
        </Card>

        <Card title="גיבוי ושחזור">
          <p className="text-sm text-muted">כל הנתונים (התקדמות, הערות, תוכניות, דף מקורות, הגדרות) בקובץ אחד — להעברה למכשיר אחר.</p>
          {backupDue(lastBackup, Object.keys(stats.refs).length > 0) && (
            <p role="status" className="mt-2 rounded-2xl border border-gold/60 bg-accent-soft px-3 py-2 text-sm" data-backup-reminder>
              <Icon name="calendar" /> {lastBackup ? `הגיבוי האחרון היה לפני ${Math.floor((Date.now() - lastBackup) / 86_400_000)} ימים` : "עוד לא גיביתם"} — מומלץ לגבות פעם בשבוע (הנתונים נשמרים רק בדפדפן הזה).
            </p>
          )}
          <TransferCard />
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() => {
                const data: Record<string, unknown> = {};
                for (let i = 0; i < localStorage.length; i++) {
                  const k = localStorage.key(i)!;
                  if (k.startsWith("sefer:")) data[k] = JSON.parse(localStorage.getItem(k) ?? "null");
                }
                downloadText(JSON.stringify({ app: "sefer-hakodesh", version: 1, exportedAt: new Date().toISOString(), data }, null, 2), "sefer-backup.json", "application/json");
                lastBackupStore.set(Date.now());
              }}
              className="press rounded-lg bg-accent px-4 py-1.5 text-sm font-semibold text-bg"
            >
              גיבוי
            </button>
            <label className="press cursor-pointer rounded-lg border border-line px-4 py-1.5 text-sm">
              שחזור מקובץ
              <input
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  try {
                    const j = JSON.parse(await f.text()) as { app?: string; data?: Record<string, unknown> };
                    if (j.app !== "sefer-hakodesh" || !j.data) throw new Error();
                    const merge = await askSure("למזג את הגיבוי עם הנתונים שכבר כאן?", { what: "במיזוג שום דבר לא נמחק. בהחלפה הנתונים שבדפדפן הזה יוחלפו במה שבגיבוי.", ok: "מיזוג", no: "החלפה מלאה" });
                    if (merge === null) return;
                    if (!merge && !await sure("ההחלפה תמחק את הנתונים הנוכחיים בדפדפן זה. להמשיך?")) return;
                    for (const [k, v] of Object.entries(j.data)) {
                      if (!k.startsWith("sefer:")) continue;
                      const cur = localStorage.getItem(k);
                      localStorage.setItem(k, JSON.stringify(merge && cur ? mergeBackupValue(JSON.parse(cur), v) : v));
                    }
                    location.reload();
                  } catch {
                    alert("הקובץ אינו גיבוי תקין של ספר הקודש");
                  }
                }}
              />
            </label>
          </div>
        </Card>
        <MeExtras />
      </div>
      <div className="mt-6">
        <MeStudyExtras />
      </div>
    </main>
  );
}
