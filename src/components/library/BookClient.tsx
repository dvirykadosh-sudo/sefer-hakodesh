"use client";

import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useMemo } from "react";
import { statsStore } from "@/lib/stats";
import { favoriteBooksStore, readLaterStore, toggleFavoriteBook, toggleReadLater } from "@/lib/library-prefs";
import { heRefFromUrl, studyHref } from "@/lib/refs";
import { toast } from "@/lib/toast";
import { AddToShelf } from "./MyShelves";
import OfflineBookButton from "@/components/pwa/OfflineBookButton";

interface Item {
  section: string;
  urlRef: string;
  label: string;
  disputes: number;
  art?: string;
}

/** תוכן העניינים של ספר: התקדמות אישית לכל פרק/עמוד, מפת חום של מחלוקות, מועדפים ו"לקרוא אחר כך" */
export default function BookClient({ bookEn, bookHe, items }: { bookEn: string; bookHe: string; items: Item[] }) {
  const stats = statsStore.use();
  const favs = favoriteBooksStore.use();
  const later = readLaterStore.use();
  const fav = favs.includes(bookEn);
  const maxDisputes = Math.max(1, ...items.map((i) => i.disputes));

  const progress = useMemo(() => {
    let studied = 0;
    let done = 0;
    const per: Record<string, number> = {};
    for (const it of items) {
      const r = stats.refs[it.urlRef];
      if (!r) continue;
      studied++;
      if (r.completedAt) done++;
      per[it.urlRef] = r.completedAt ? 1 : r.total ? Math.min(1, r.seen.length / r.total) : 0;
    }
    return { studied, done, per, pct: items.length ? Math.round((done / items.length) * 100) : 0 };
  }, [stats, items]);

  const next = items.find((it) => !stats.refs[it.urlRef]?.completedAt);

  return (
    <>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={fav}
          onClick={() => toast(toggleFavoriteBook(bookEn) ? `${bookHe} נוסף למועדפים` : `${bookHe} הוסר מהמועדפים`, "★")}
          className={`press rounded-lg border px-4 py-1.5 text-sm ${fav ? "border-accent bg-accent-soft font-bold" : "border-line"}`}
        >
          <Icon name="star" filled={fav} /> {fav ? "במועדפים" : "הוספה למועדפים"}
        </button>
        <AddToShelf en={bookEn} />
        <OfflineBookButton urlRefs={items.map((i) => i.urlRef)} bookHe={bookHe} en={bookEn} />
        {next && progress.studied > 0 && (
          <Link href={studyHref(next.urlRef)} className="press rounded-lg border border-accent px-4 py-1.5 text-sm font-bold">
            להמשיך: {next.label} ←
          </Link>
        )}
      </div>

      {progress.studied > 0 && <section aria-labelledby="bk-progress" className="mt-8">
        <h2 id="bk-progress" className="font-serif text-2xl font-bold">
          ההתקדמות שלי
        </h2>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.pct} aria-label={`הושלמו ${progress.pct}% מ${bookHe}`}>
          <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${progress.pct}%` }} />
        </div>
        <div className="bk-strip" aria-hidden data-strip>{items.map((it) => <i key={it.section} style={{ ["--p" as string]: `${Math.round((progress.per[it.urlRef] ?? 0) * 100)}%` }} />)}</div>
        <p className="mt-1 text-sm text-muted">
          {progress.done} הושלמו · {progress.studied} התחלתם · מתוך {items.length} ({progress.pct}%)
        </p>
      </section>}

      <section aria-labelledby="bk-toc" className="mt-10">
        <h2 id="bk-toc" className="font-serif text-3xl font-bold">
          תוכן עניינים
        </h2>
        <p className="mt-1 text-sm text-muted">{[items.some((i) => i.disputes) && "מאזניים: מספר המחלוקות בפרק", progress.studied > 0 && "פס תחתון: כמה למדתם, מסגרת צבועה: הושלם"].filter(Boolean).join(" · ")}</p>
        <ol className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))]">
          {items.map((it) => {
            const p = progress.per[it.urlRef] ?? 0;
            const inLater = later.some((l) => l.urlRef === it.urlRef);
            return (
              <li key={it.section} className="group relative">
                <Link
                  href={studyHref(it.urlRef)}
                  className={`press relative flex h-full min-h-16 flex-col items-center justify-center overflow-hidden rounded-xl border px-2 pb-2.5 pt-2 text-center font-serif transition hover:shadow-md ${p === 1 ? "border-accent bg-accent-soft" : "border-line bg-surface"}`}
                  style={it.disputes ? { boxShadow: `inset 0 0 0 999px color-mix(in srgb, var(--accent) ${Math.round((it.disputes / maxDisputes) * 18)}%, transparent)` } : undefined}
                >
                  {it.art && <svg viewBox="0 0 100 100" className="bk-art" aria-hidden><use href={`#k-${it.art}`} /></svg>}
                  <span className="text-xl font-bold">{it.label}</span>
                  {it.disputes > 0 && <span className="text-[11px] text-muted"><Icon name="scales" /> {it.disputes}</span>}
                  {p > 0 && <span className="absolute inset-x-0 bottom-0 h-1 bg-accent" style={{ width: `${Math.round(p * 100)}%` }} aria-hidden />}
                  <span className="sr-only">{p === 1 ? " — הושלם" : p > 0 ? ` — ${Math.round(p * 100)}% נלמד` : ""}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => toast(toggleReadLater({ urlRef: it.urlRef, heRef: heRefFromUrl(it.urlRef) }) ? "נוסף ל'לקרוא אחר כך'" : "הוסר מ'לקרוא אחר כך'", "🔖")}
                  aria-pressed={inLater}
                  aria-label={`${inLater ? "הסרה מ" : "הוספה ל"}לקרוא אחר כך: ${it.label}`}
                  className={`absolute end-1 top-1 rounded-lg px-1 text-xs transition ${inLater ? "opacity-100" : "opacity-0 focus:opacity-100 group-hover:opacity-70"}`}
                >
                  <Icon name="bookmark" />
                </button>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}
