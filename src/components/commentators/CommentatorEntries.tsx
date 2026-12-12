"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { positionColor } from "@/lib/disputes";
import { commentPrefsStore, depthTabStore } from "@/lib/study-extras";
import { normalizeHebrew } from "@/lib/text-utils";

export interface EntryItem {
  id: string;
  topic: string;
  heRef: string;
  href: string;
  book: string;
  /** סדר בספרייה (לפי סדר הספרים במאגר) */
  order: number;
  position: number;
  label: string;
  summary: string;
  quote: string;
  others: string[];
}

type Sort = "book" | "topic" | "rivals";

/** רשימת השיטות בדף מפרש — מיון, סינון לפי ספר וחיפוש */
export default function CommentatorEntries({ items, nameHe }: { items: EntryItem[]; nameHe: string }) {
  const [sort, setSort] = useState<Sort>("book");
  const [book, setBook] = useState("");
  const [q, setQ] = useState("");
  const books = useMemo(() => [...new Set(items.map((i) => i.book))], [items]);
  const shown = useMemo(() => {
    const nq = normalizeHebrew(q);
    const out = items.filter((i) => (!book || i.book === book) && (!nq || normalizeHebrew(`${i.topic} ${i.summary} ${i.quote} ${i.others.join(" ")}`).includes(nq)));
    return out.sort((a, b) => (sort === "topic" ? a.topic.localeCompare(b.topic, "he") : sort === "rivals" ? b.others.length - a.others.length || a.order - b.order : a.order - b.order));
  }, [items, sort, book, q]);

  if (!items.length) return <p className="rounded-2xl border-2 border-dashed border-line p-6 text-center text-muted">עדיין לא מופו מחלוקות עם {nameHe}.</p>;

  return (
    <>
      {items.length > 2 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm" data-entries-tools>
          <label className="sr-only" htmlFor="ce-q">
            חיפוש בשיטות
          </label>
          <input id="ce-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔍 חיפוש בשיטות…" className="min-w-0 flex-1 rounded-full border-2 border-line bg-surface px-3 py-1 outline-none focus:border-accent" />
          {books.length > 1 && (
            <>
              <label className="sr-only" htmlFor="ce-book">
                סינון לפי ספר
              </label>
              <select id="ce-book" value={book} onChange={(e) => setBook(e.target.value)} className="rounded-full border-2 border-line bg-surface px-2 py-1">
                <option value="">כל הספרים</option>
                {books.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </>
          )}
          <label className="sr-only" htmlFor="ce-sort">
            מיון
          </label>
          <select id="ce-sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="rounded-full border-2 border-line bg-surface px-2 py-1" data-entries-sort>
            <option value="book">לפי סדר הספרים</option>
            <option value="topic">לפי נושא (א-ב)</option>
            <option value="rivals">הכי הרבה חולקים</option>
          </select>
          {shown.length !== items.length && <span className="text-xs text-muted">{shown.length} מתוך {items.length}</span>}
        </div>
      )}
      <ul className="space-y-3">
        {shown.map((d, i) => (
          <li key={d.id} className="animate-fade-up rounded-2xl border border-line bg-surface p-4" style={{ ["--i" as string]: Math.min(i, 10) }}>
            <Link href={d.href} className="font-serif text-lg font-bold hover:text-accent">
              {d.topic}
            </Link>
            <p className="text-xs text-muted">{d.heRef}</p>
            <p className="mt-2 text-sm">
              <span className="me-1 rounded-full border-2 px-2 py-0.5 text-xs font-bold text-ink" style={{ borderColor: positionColor(d.position), background: `color-mix(in oklab, ${positionColor(d.position)} 14%, var(--surface))` }}>
                {d.label}
              </span>
              {d.summary}
            </p>
            <blockquote className="mt-2 border-s-4 ps-3 text-sm text-ink/80" style={{ borderColor: positionColor(d.position) }}>
              {d.quote}
            </blockquote>
            {d.others.length > 0 && <p className="mt-2 text-xs text-muted">חולקים: {d.others.join(", ")}</p>}
          </li>
        ))}
        {shown.length === 0 && <li className="text-center text-sm text-muted">אין שיטה שמתאימה לסינון.</li>}
      </ul>
    </>
  );
}

/** "להתחיל ללמוד עם X": נועץ את המפרש בראש רשימת המפרשים ופותח את המקום הראשון שלו */
export function StartWith({ slug, nameHe, href }: { slug: string; nameHe: string; href: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        commentPrefsStore.set((p) => ({ ...p, pinned: [slug, ...p.pinned.filter((x) => x !== slug)], hidden: p.hidden.filter((x) => x !== slug) }));
        depthTabStore.set("all");
        router.push(href);
      }}
      className="press rounded-full bg-gradient-to-l from-bavli to-yerushalmi px-4 py-1.5 text-sm font-bold text-white shadow"
      data-start-with
    >
      📖 להתחיל ללמוד עם {nameHe}
    </button>
  );
}
