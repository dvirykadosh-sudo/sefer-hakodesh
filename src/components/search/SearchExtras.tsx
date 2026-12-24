"use client";

import BookCover from "@/components/ui/BookCover";
import Icon from "@/components/ui/Icon";
import { searchGlossary } from "@/data/glossary";
import { latinBooks } from "@/lib/search-utils";
import { suggestParasha, parashaRange } from "@/data/parashot";
import { editDistance } from "@/lib/lashon";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { bookmarksStore } from "@/lib/bookmarks";
import { bookUrlTitle, CORPUS_LABELS, findBook } from "@/lib/catalog";
import {
  disputeCommentators,
  normalizeForMatch,
  type DisputeDTO,
} from "@/lib/disputes";
import { notesStore, sheetStore } from "@/lib/reader";
import { searchBooks, studyHref } from "@/lib/refs";

/** טעינה חד-פעמית של מפת המחלוקות (משותפת לכל החיפושים בעמוד) */
let disputesCache: Promise<DisputeDTO[]> | null = null;
function loadDisputes(): Promise<DisputeDTO[]> {
  disputesCache ??= fetch("/api/disputes")
    .then((r) =>
      r.ok ? r.json() : Promise.reject(new Error(String(r.status))),
    )
    .then((d: { disputes: DisputeDTO[] }) => d.disputes)
    .catch((e) => {
      disputesCache = null;
      throw e;
    });
  return disputesCache;
}

function disputeText(d: DisputeDTO): string {
  return [
    d.topic,
    d.question,
    d.heRef,
    d.nafkaMina,
    d.halakha,
    ...d.positions.flatMap((p) => [
      p.label,
      p.summary,
      ...p.holders.map((h) => `${h.nameHe} ${h.quote ?? ""}`),
    ]),
  ].join(" ");
}

/** תוצאות מקומיות לצד החיפוש ב-Sefaria: ספרים, מחלוקות, ההערות, הסימניות ודף המקורות שלי */
export default function SearchExtras({ q }: { q: string }) {
  const notes = notesStore.use();
  const bookmarks = bookmarksStore.use();
  const sheet = sheetStore.use();
  const [disputes, setDisputes] = useState<DisputeDTO[] | null>(null);
  const [dErr, setDErr] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let alive = true;
    setDErr(false);
    loadDisputes()
      .then((d) => alive && setDisputes(d))
      .catch(() => alive && setDErr(true));
    return () => {
      alive = false;
    };
  }, [retry]);

  const nq = normalizeForMatch(q);
  const res = useMemo(() => {
    const latin = /^[a-z' -]{3,}$/i.test(q.trim());
    if (nq.length < 2 && !latin) return null;
    // חיפוש באותיות לטיניות: רק ספרים (שאר הסעיפים עבריים)
    const has = (s: string | undefined) =>
      nq.length >= 2 && !!s && normalizeForMatch(s).includes(nq);
    return {
      books: [...new Map([...latinBooks(q), ...searchBooks(q, 6)].map((b) => [b.en, b])).values()].slice(0, 6),
      dict: searchGlossary(q).slice(0, 6),
      parasha: suggestParasha(q, editDistance),
      disputes: (disputes ?? []).filter((d) => has(disputeText(d))).slice(0, 6),
      commentators: [
        ...new Map(
          (disputes ?? [])
            .flatMap(disputeCommentators)
            .filter((c) => has(c.nameHe) || has(c.slug))
            .map((c) => [c.slug, c]),
        ).values(),
      ].slice(0, 6),
      notes: Object.values(notes)
        .filter((n) => has(n.note) || has(n.excerpt) || has(n.heRef))
        .slice(0, 6),
      bookmarks: bookmarks
        .filter((b) => has(b.excerpt) || has(b.heRef) || has(b.label))
        .slice(0, 6),
      sheet: sheet.items
        .filter(
          (i) =>
            has(i.heRef) ||
            has(i.title) ||
            has(i.note) ||
            has(i.html.replace(/<[^>]+>/g, " ")),
        )
        .slice(0, 6),
    };
  }, [nq, q, disputes, notes, bookmarks, sheet]);

  if (!res) return null;
  const empty =
    !res.commentators.length &&
    !res.books.length &&
    !res.disputes.length &&
    !res.notes.length &&
    !res.bookmarks.length &&
    !res.sheet.length &&
    !res.dict.length &&
    !res.parasha;
  if (empty && !dErr) return null;

  const box = "rounded-2xl border border-line bg-surface p-3";
  const h = "mb-1.5 text-xs font-semibold text-muted";
  return (
    <div data-search-extras className="mb-4 grid gap-3 sm:grid-cols-2">
      {res.parasha && (
        <div className={`${box} sm:col-span-2`} data-search-parasha>
          <p className={h}><Icon name="scroll" /> {res.parasha.exact ? "פרשת השבוע" : "אולי התכוונתם לפרשה"}</p>
          <Link href={studyHref(`${res.parasha.parasha.book}.${res.parasha.parasha.start[0]}.${res.parasha.parasha.start[1]}`)} className="font-serif text-lg font-bold hover:text-accent">
            פרשת {res.parasha.parasha.he}
          </Link>{" "}
          <span className="text-xs text-muted">
            {findBook(res.parasha.parasha.book)?.he} <span dir="ltr">{parashaRange(res.parasha.parasha)}</span>
          </span>
        </div>
      )}
      {res.dict.length > 0 && (
        <div className={box} data-search-dict>
          <p className={h}>במילון</p>
          <ul className="space-y-1 text-sm">
            {res.dict.map((g) => (
              <li key={g.term}>
                <Link href={`/dictionary?q=${encodeURIComponent(g.term)}`} className="font-semibold hover:text-accent hover:underline">
                  {g.term}
                </Link>{" "}
                <span className="text-muted">— {g.meaning}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {res.books.length > 0 && (
        <div className={box}>
          <p className={h}>ספרים</p>
          <ul className="space-y-1 text-sm">
            {res.books.map((b) => (
              <li key={b.en}>
                <Link
                  href={`/book/${bookUrlTitle(b)}`}
                  className="flex items-center gap-3 font-semibold text-accent hover:underline"
                >
                  <span aria-hidden className="mini-cover !w-9"><BookCover en={b.en} he={b.he} corpus={b.corpus} group={b.group} /></span>
                  {b.he}

                <span className="text-xs text-muted">
                  {CORPUS_LABELS[b.corpus]}
                </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {res.commentators.length > 0 && (
        <div className={box}>
          <p className={h}>מפרשים</p>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
            {res.commentators.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/commentators/${encodeURIComponent(c.slug)}`}
                  className="font-semibold text-accent hover:underline"
                >
                  {c.nameHe}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {(res.disputes.length > 0 || dErr) && (
        <div className={box}>
          <p className={h}>במפת המחלוקות</p>
          {dErr ? (
            <p className="text-sm">
              לא הצלחנו לטעון את המחלוקות.{" "}
              <button
                onClick={() => setRetry((r) => r + 1)}
                className="font-semibold text-accent underline"
              >
                נסו שוב
              </button>
            </p>
          ) : (
            <ul className="space-y-1 text-sm">
              {res.disputes.map((d) => (
                <li key={d.id}>
                  <Link
                    href={`/disputes/${d.id}`}
                    className="font-semibold text-accent hover:underline"
                  >
                    {d.topic}
                  </Link>{" "}
                  <span className="text-xs text-muted">· {d.heRef}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {res.notes.length > 0 && (
        <div className={box}>
          <p className={h}>בהערות שלי</p>
          <ul className="space-y-1 text-sm">
            {res.notes.map((n) => (
              <li key={n.ref}>
                <Link
                  href={studyHref(n.urlRef)}
                  className="font-semibold text-accent hover:underline"
                >
                  {n.heRef}
                </Link>
                {n.note && (
                  <span className="text-muted"> — {n.note.slice(0, 80)}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      {res.bookmarks.length > 0 && (
        <div className={box}>
          <p className={h}>בסימניות שלי</p>
          <ul className="space-y-1 text-sm">
            {res.bookmarks.map((b) => (
              <li key={b.key}>
                <Link
                  href={studyHref(b.urlRef)}
                  className="font-semibold text-accent hover:underline"
                >
                  {b.heRef}
                </Link>
                <span className="text-muted"> — {b.excerpt.slice(0, 70)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {res.sheet.length > 0 && (
        <div className={box}>
          <p className={h}>בדף המקורות שלי</p>
          <ul className="space-y-1 text-sm">
            {res.sheet.map((i) => (
              <li key={i.id}>
                <Link
                  href="/sheet"
                  className="font-semibold text-accent hover:underline"
                >
                  {i.heRef || i.title || "קטע טקסט"}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
