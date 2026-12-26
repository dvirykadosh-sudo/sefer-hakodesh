"use client";

import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { statsStore, dayKey } from "@/lib/stats";
import { yearSummary, avgMinutesPerUnit, corpusMosaic, levelOf, LEVELS, minutesByBook, monthGrid, reviewDue, studyPoints } from "@/lib/progress-extras";
import { CORPUS_LABELS, CORPUS_STYLE, bookUrlTitle, findBook, type Corpus } from "@/lib/catalog";
import { notesStore, highlightLabel, settingsStore, type HighlightColor } from "@/lib/reader";
import { createLocalStore } from "@/lib/local-store";
import { downloadText } from "@/lib/browser-tools";
import { studyHref } from "@/lib/refs";
import { copyText, toast } from "@/lib/toast";
import { hebrewDate } from "@/lib/browser-tools";

const card = "animate-fade-up rounded-3xl border border-line bg-surface p-5 shadow-sm";
const H = ({ children, id }: { children: React.ReactNode; id: string }) => (
  <h2 id={id} className="mb-3 font-serif text-xl font-bold">
    {children}
  </h2>
);

export interface JournalEntry {
  id: string;
  at: number;
  text: string;
}
export const journalStore = createLocalStore<JournalEntry[]>("sefer:journal", [], (raw) => (Array.isArray(raw) ? (raw as JournalEntry[]) : []));

/** קובץ ‎.doc (HTML ש-Word פותח) — בלי ספריות חיצוניות */
export function wordDoc(title: string, bodyHtml: string): string {
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{direction:rtl;font-family:"David","Times New Roman",serif;font-size:14pt;line-height:1.7}h1,h2{color:#6b4a12}blockquote{border-right:3px solid #c9a24a;margin:0;padding-right:10px;color:#444}</style></head><body dir="rtl">${bodyHtml}</body></html>`;
}
export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function Level() {
  const stats = statsStore.use();
  const lv = levelOf(studyPoints(stats));
  return (
    <section className={card} aria-labelledby="me-level" data-level>
      <H id="me-level">רמת לימוד</H>
      <p className="font-serif text-3xl font-bold">{lv.name}</p>
      <p className="text-sm text-muted">
        {lv.points.toLocaleString("he-IL")} נקודות{lv.next !== null && ` · עוד ${(lv.next - lv.points).toLocaleString("he-IL")} לרמה "${LEVELS[lv.index + 1].name}"`}
      </p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(lv.progress * 100)} aria-label="התקדמות לרמה הבאה">
        <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: `${Math.round(lv.progress * 100)}%` }} />
      </div>
      <p className="mt-2 text-xs text-muted">נקודה לכל קטע, 10 לכל פרק או דף שהושלם, ונקודה לכל 5 דקות לימוד.</p>
    </section>
  );
}

function Mosaic({ corpus }: { corpus: Corpus }) {
  const stats = statsStore.use();
  const cells = useMemo(() => corpusMosaic(stats, corpus), [stats, corpus]);
  const color = CORPUS_STYLE[corpus].color;
  const done = cells.reduce((a, c) => a + c.completed, 0);
  const total = cells.reduce((a, c) => a + c.total, 0);
  return (
    <section className={`${card} md:col-span-2`} aria-labelledby={`me-mosaic-${corpus}`} data-mosaic={corpus}>
      <H id={`me-mosaic-${corpus}`}>
        המפה שלי ב{CORPUS_LABELS[corpus]}{" "}
        <span className="text-sm font-normal text-muted">
          ({done} מתוך {total} {corpus === "BAVLI" ? "עמודים" : "פרקים"} הושלמו)
        </span>
      </H>
      <ul className="flex flex-wrap gap-1">
        {cells.map((c) => {
          const pct = c.total ? Math.max(c.completed, c.studied * 0.5) / c.total : 0;
          return (
            <li key={c.en}>
              <Link
                href={`/book/${bookUrlTitle(findBook(c.en)!)}`}
                title={`${c.he}: ${c.studied} נלמדו, ${c.completed} הושלמו מתוך ${c.total}`}
                aria-label={`${c.he.length <= 6 ? "" : c.he.slice(0, 5) + "…, "}${c.he}: ${c.completed} מתוך ${c.total} הושלמו`}
                className="block h-7 min-w-7 rounded-md border border-line px-1 text-center text-[10px] leading-7"
                style={{ background: pct > 0 ? `color-mix(in oklab, ${color} ${Math.round(15 + pct * 70)}%, var(--surface))` : undefined }}
              >
                {c.he.length <= 6 ? c.he : c.he.slice(0, 5) + "…"}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Review() {
  const stats = statsStore.use();
  const due = useMemo(() => reviewDue(stats), [stats]);
  const avg = avgMinutesPerUnit(stats);
  const books = minutesByBook(stats).slice(0, 6);
  const max = books[0]?.minutes ?? 1;
  return (
    <section className={card} aria-labelledby="me-review" data-review>
      <H id="me-review">חזרה וזמנים</H>
      {due.length ? (
        <ul className="space-y-1 text-sm">
          {due.map((d) => (
            <li key={d.urlRef}>
              <Link href={studyHref(d.urlRef)} className="text-accent underline">
                {d.heRef}
              </Link>{" "}
              — למדתם לפני {d.ago === 7 ? "שבוע" : "חודש"}. זמן טוב לחזרה.
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">אין חזרות להיום. פרק שתסיימו יחזור לכאן אחרי שבוע ואחרי חודש.</p>
      )}
      <p className="mt-3 text-sm" data-avg-time>
        זמן ממוצע לפרק/דף שהושלם: <b>{avg === null ? "—" : `${avg} דק׳`}</b>
      </p>
      {books.length > 0 && (
        <div className="mt-3" data-minutes-by-book>
          <p className="text-xs font-semibold text-muted">דקות לימוד לפי ספר</p>
          <ul className="mt-1 space-y-1">
            {books.map((b) => (
              <li key={b.en} className="text-sm">
                <div className="flex justify-between">
                  <span>{b.he}</span>
                  <span className="text-muted">{b.minutes} דק׳</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: `${(b.minutes / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function CorpusPie() {
  const stats = statsStore.use();
  const parts = useMemo(() => {
    const m = new Map<Corpus, number>();
    for (const r of Object.values(stats.refs)) if (r.corpus) m.set(r.corpus, (m.get(r.corpus) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [stats]);
  const total = parts.reduce((a, [, n]) => a + n, 0);
  if (!total) return null;
  let acc = 0;
  const grad = parts.map(([c, n]) => {
    const from = (acc / total) * 360;
    acc += n;
    return `${CORPUS_STYLE[c].color} ${from}deg ${(acc / total) * 360}deg`;
  });
  return (
    <section className={card} aria-labelledby="me-pie" data-pie>
      <H id="me-pie">חלוקת הלימוד</H>
      <div className="flex items-center gap-4">
        <div className="h-28 w-28 shrink-0 rounded-full border border-line" style={{ background: `conic-gradient(${grad.join(",")})` }} role="img" aria-label={parts.map(([c, n]) => `${CORPUS_LABELS[c]} ${Math.round((n / total) * 100)}%`).join(", ")} />
        <ul className="space-y-1 text-sm">
          {parts.map(([c, n]) => (
            <li key={c} className="flex items-center gap-2">
              <span className="inline-block h-3 w-3 rounded-sm" style={{ background: CORPUS_STYLE[c].color }} aria-hidden />
              {CORPUS_LABELS[c]} — {Math.round((n / total) * 100)}%
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const WD = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"];
function MonthCalendar() {
  const stats = statsStore.use();
  const [off, setOff] = useState(0);
  const base = new Date();
  const d0 = new Date(base.getFullYear(), base.getMonth() + off, 1);
  const weeks = monthGrid(d0.getFullYear(), d0.getMonth());
  const title = new Intl.DateTimeFormat("he-IL", { month: "long", year: "numeric" }).format(d0);
  return (
    <section className={card} aria-labelledby="me-cal" data-month-calendar>
      <div className="mb-3 flex items-center justify-between">
        <h2 id="me-cal" className="font-serif text-xl font-bold">
          <Icon name="calendar" /> {title}
        </h2>
        <span className="flex gap-1">
          <button type="button" onClick={() => setOff((o) => o - 1)} aria-label="החודש הקודם" className="press rounded-lg border border-line px-2">
            ›
          </button>
          <button type="button" onClick={() => setOff((o) => Math.min(0, o + 1))} disabled={off === 0} aria-label="החודש הבא" className="press rounded-lg border border-line px-2 disabled:opacity-60">
            ‹
          </button>
        </span>
      </div>
      <table className="w-full table-fixed text-center text-xs">
        <thead>
          <tr>
            {WD.map((w) => (
              <th key={w} scope="col" className="pb-1 font-normal text-muted">
                {w}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((w, i) => (
            <tr key={i}>
              {w.map((d, j) => {
                if (!d) return <td key={j} />;
                const k = dayKey(d);
                const seg = stats.segments[k] ?? 0;
                const min = stats.minutes[k] ?? 0;
                return (
                  <td key={j} className="p-0.5">
                    <span
                      className={`block rounded-lg py-1 ${seg || min ? "bg-accent-soft font-bold" : ""} ${k === dayKey() ? "ring-2 ring-[var(--gold)]" : ""}`}
                      title={`${hebrewDate(d) ?? ""}${seg || min ? ` · ${seg} קטעים · ${min} דק׳` : ""}`}
                    >
                      {d.getDate()}
                      {seg > 0 && <span className="block text-[9px] font-normal text-muted">{seg}</span>}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Journal() {
  const list = journalStore.use();
  const [text, setText] = useState("");
  return (
    <section className={card} aria-labelledby="me-journal" data-journal>
      <H id="me-journal">יומן לימוד</H>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const t = text.trim();
          if (!t) return;
          journalStore.set((l) => [{ id: Date.now().toString(36), at: Date.now(), text: t.slice(0, 2000) }, ...l].slice(0, 500));
          setText("");
          toast("נרשם ביומן", "📓");
        }}
      >
        <label htmlFor="journal-text" className="sr-only">
          רשומה חדשה ביומן
        </label>
        <textarea id="journal-text" value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder="מה למדתי היום, מה חידש לי, שאלה שנשארה…" className="w-full rounded-2xl border border-line bg-bg px-3 py-2 outline-none focus:border-accent" />
        <div className="mt-1 flex gap-2">
          <button type="submit" className="press rounded-lg bg-accent px-4 py-1 text-sm font-semibold text-bg">
            רישום
          </button>
          {list.length > 0 && (
            <button type="button" onClick={() => downloadText(list.map((e) => `## ${new Date(e.at).toLocaleDateString("he-IL")}\n\n${e.text}\n`).join("\n"), "study-journal.md")} className="press rounded-lg border border-line px-3 py-1 text-sm">
              ייצוא
            </button>
          )}
        </div>
      </form>
      <ul className={list.length ? "jr mt-4 max-h-[26rem] overflow-y-auto" : ""} tabIndex={list.length ? 0 : undefined}>
        {list.map((e) => (
          <li key={e.id} className="rounded-xl bg-surface-2 px-3 py-2 text-sm">
            <span className="flex justify-between text-xs text-muted">
              {new Date(e.at).toLocaleDateString("he-IL", { weekday: "long", day: "numeric", month: "long" })}
              <button type="button" onClick={() => journalStore.set((l) => l.filter((x) => x.id !== e.id))} aria-label="מחיקת הרשומה" className="hover:text-ink">
                ✕
              </button>
            </span>
            <span className="whitespace-pre-wrap">{e.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function NotesExports() {
  const notes = Object.values(notesStore.use());
  const highlighted = notes.filter((n) => n.color);
  if (!notes.length) return null;
  const sorted = [...notes].sort((a, b) => a.ref.localeCompare(b.ref, "en", { numeric: true }));
  const label = (c?: string) => (c ? highlightLabel(c as HighlightColor, settingsStore.get()) : undefined);
  return (
    <section className={card} aria-labelledby="me-exports" data-notes-exports>
      <H id="me-exports">ההדגשות וההערות שלי — לקובץ</H>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => downloadText(wordDoc("ההערות שלי", `<h1>ההערות שלי — ספר הקודש</h1>${sorted.map((n) => `<h2>${esc(n.heRef)}</h2><blockquote>${esc(n.excerpt)}</blockquote>${n.note ? `<p>${esc(n.note)}</p>` : ""}`).join("")}`), "my-notes.doc", "application/msword")}
          className="press rounded-lg border border-line px-3 py-1 text-sm hover:border-accent"
        >
          הערות ל-Word
        </button>
        {highlighted.length > 0 && (
          <button
            type="button"
            onClick={() => {
              const w = window.open("", "_blank");
              if (!w) return toast("הדפדפן חסם חלון חדש", "⚠️");
              w.document.write(wordDoc("קטעים שהדגשתי", `<h1>קטעים שהדגשתי</h1>${highlighted.map((n) => `<h2>${esc(n.heRef)} <small>(${esc(label(n.color) ?? "")})</small></h2><blockquote>${esc(n.excerpt)}</blockquote>${n.note ? `<p>${esc(n.note)}</p>` : ""}`).join("")}`));
              w.document.close();
              w.focus();
              w.print();
            }}
            className="press rounded-lg border border-line px-3 py-1 text-sm hover:border-accent"
          >
            הדפסת {highlighted.length} קטעים מודגשים
          </button>
        )}
      </div>
    </section>
  );
}

/** מספר שעולה בהדרגה (בלי אנימציה למי שביקש תנועה מופחתת) */
function CountUp({ to }: { to: number }) {
  const [v, setV] = useState(to);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || to === 0) return setV(to);
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 1200);
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{v.toLocaleString("he-IL")}</>;
}

const MONTHS_HE = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];

function YearInReview() {
  const stats = statsStore.use();
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => setYear(new Date().getFullYear()), []);
  const y = useMemo(() => (year ? yearSummary(stats, year) : null), [stats, year]);
  if (!y || !year) return null;
  const hours = Math.floor(y.minutes / 60);
  const cells: [string, number, string][] = [
    ["⏱️", hours >= 2 ? hours : y.minutes, hours >= 2 ? "שעות לימוד" : "דקות לימוד"],
    ["📅", y.days, "ימים שלמדתם"],
    ["🔥", y.longestStreak, "הרצף הארוך ביותר (ימים)"],
    ["📜", y.segments, "קטעים"],
    ["✅", y.completed, "פרקים ודפים שהושלמו"],
    ["🌱", y.started, "פרקים ודפים שהתחלתם"],
  ];
  const text = `השנה שלי בלימוד (${year}): ${cells.map(([, n, l]) => `${n.toLocaleString("he-IL")} ${l}`).join(" · ")}${y.bestMonth ? ` · החודש החזק: ${MONTHS_HE[y.bestMonth.month0]}` : ""} — ספר הקודש`;
  return (
    <section className={`${card} md:col-span-2`} aria-labelledby="me-year" data-year-summary>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <H id="me-year">שנה בלימוד — {year}</H>
        <span className="flex gap-1 text-sm">
          <button type="button" onClick={() => setYear(year - 1)} className="press rounded-lg border border-line px-3 py-0.5">
            {year - 1}
          </button>
          <button type="button" onClick={() => setYear(new Date().getFullYear())} disabled={year === new Date().getFullYear()} className="press rounded-lg border border-line px-3 py-0.5 disabled:opacity-60">
            השנה
          </button>
        </span>
      </div>
      {y.days === 0 ? (
        <p className="text-sm text-muted">אין עדיין לימוד רשום בשנה הזו.</p>
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {cells.map(([icon, n, label], i) => (
              <li key={label} className="animate-pop rounded-2xl bg-surface-2 p-3 text-center" style={{ ["--i" as string]: i }}>
                <span className="text-2xl" aria-hidden>
                  <Icon name={icon} />
                </span>
                <b className="block font-serif text-3xl">
                  <CountUp to={n} />
                </b>
                <span className="text-xs text-muted">{label}</span>
              </li>
            ))}
          </ul>
          {y.bestMonth && (
            <p className="mt-3 text-center text-sm">
              החודש החזק ביותר: <b>{MONTHS_HE[y.bestMonth.month0]}</b> ({Math.round(y.bestMonth.minutes)} דקות)
            </p>
          )}
          <p className="mt-3 text-center">
            <button type="button" onClick={() => copyText(text, "הסיכום הועתק — אפשר להדביק ולשתף")} className="press rounded-lg border border-accent px-4 py-1 text-sm font-semibold text-accent">
              ⧉ העתקת הסיכום לשיתוף
            </button>
          </p>
        </>
      )}
    </section>
  );
}

export default function MeExtras() {
  return (
    <>
      <YearInReview />
      <Level />
      <Review />
      <CorpusPie />
      <MonthCalendar />
      <Mosaic corpus="BAVLI" />
      <Mosaic corpus="TANAKH" />
      <Journal />
      <NotesExports />
    </>
  );
}
