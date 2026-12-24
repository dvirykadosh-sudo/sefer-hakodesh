"use client";

import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { bookMotif } from "@/data/motifs";
import { perakimOf } from "@/lib/perakim";
import { useMemo, useState } from "react";
import { BOOKS, CORPUS_LABELS, CORPUS_STYLE, groupBooks, listAmudim, sectionNoun, sectionNounPlural, type Book, type Corpus, bookSections } from "@/lib/catalog";
import { makeUrlRef, sectionLabelHe, studyHref, toHebrewNumeral } from "@/lib/refs";
import { bookUnits } from "@/lib/catalog";
import { statsStore } from "@/lib/stats";

const CORPORA: { id: Corpus; desc: string }[] = [
  { id: "TANAKH", desc: "תורה, נביאים וכתובים" },
  { id: "MISHNAH", desc: "שישה סדרי משנה" },
  { id: "BAVLI", desc: "37 מסכתות" },
  { id: "YERUSHALMI", desc: "39 מסכתות" },
  { id: "TOSEFTA", desc: "61 מסכתות" },
  { id: "MIDRASH", desc: "מדרש רבה, תנחומא, מכילתא, ספרי ועוד" },
  { id: "HALAKHA", desc: "רמב״ם, טור, שולחן ערוך ומשנה ברורה" },
  { id: "MACHSHAVA", desc: "מוסר, מחשבה וזוהר" },
];

export function SectionGrid({ book, onPick, done }: { book: Book; onPick?: () => void; done?: Set<string> }) {
  if (book.corpus === "BAVLI") {
    const amudim = listAmudim(book);
    const dafs = [...new Set(amudim.map((a) => Number(a.slice(0, -1))))];
    const perakim = perakimOf(book.en);
    return (
      <>
      {perakim.length > 1 && (
        <details className="mb-3 rounded-2xl border border-line bg-surface px-3 py-2" data-perakim>
          <summary className="cursor-pointer text-sm font-semibold">לפי פרקי המשנה ({perakim.length})</summary>
          <ol className="mt-2 flex flex-wrap gap-1.5">
            {perakim.map((p) => (
              <li key={p.n}>
                <Link onClick={onPick} href={studyHref(p.segment > 1 ? `${makeUrlRef(book, p.section)}.${p.segment}` : makeUrlRef(book, p.section))} className="press inline-block rounded-lg border border-line px-3 py-1 text-sm hover:border-accent hover:text-accent" title={sectionLabelHe(book, p.section)}>
                  <span className="text-muted">{toHebrewNumeral(p.n)}</span> {p.he}
                </Link>
              </li>
            ))}
          </ol>
        </details>
      )}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-1.5">
        {dafs.map((d) => (
          <div key={d} className="flex overflow-hidden rounded-lg border border-line bg-surface text-sm transition hover:shadow-md">
            {(["a", "b"] as const).map((a) =>
              amudim.includes(`${d}${a}`) ? (
                <Link
                  key={a}
                  onClick={onPick}
                  href={studyHref(makeUrlRef(book, `${d}${a}`))}
                  title={`${sectionLabelHe(book, `${d}${a}`)}${done?.has(makeUrlRef(book, `${d}${a}`)) ? " — נלמד ✓" : ""}`}
                  data-learned={done?.has(makeUrlRef(book, `${d}${a}`)) ? "" : undefined}
                  className={`py-1 text-center font-serif transition hover:bg-accent hover:text-bg ${a === "a" ? "flex-[2]" : "flex-1 border-s border-line"} ${done?.has(makeUrlRef(book, `${d}${a}`)) ? "learned-cell" : ""}`}
                >
                  {a === "a" ? `${toHebrewNumeral(d, false)}.` : ":"}
                </Link>
              ) : (
                <span key={a} className="flex-1" />
              ),
            )}
          </div>
        ))}
      </div>
      </>
    );
  }
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1.5">
      {bookSections(book).map(Number).map((ch) => (
        <Link
          key={ch}
          onClick={onPick}
          href={studyHref(makeUrlRef(book, String(ch)))}
          title={done?.has(makeUrlRef(book, String(ch))) ? "נלמד ✓" : undefined}
          data-learned={done?.has(makeUrlRef(book, String(ch))) ? "" : undefined}
          className={`${done?.has(makeUrlRef(book, String(ch))) ? "learned-cell " : ""}press rounded-lg border border-line bg-surface py-1 text-center font-serif text-sm hover:border-accent hover:bg-accent hover:text-bg`}
        >
          {toHebrewNumeral(ch, false)}
        </Link>
      ))}
    </div>
  );
}

function spinePct(b: Book, learned: Set<string>): number {
  if (!learned.size) return 0;
  const u = bookUnits(b);
  const n = u.filter((x) => learned.has(x)).length;
  return u.length ? Math.round((n / u.length) * 100) : 0;
}

/** הספרייה: שמונת התחומים (פס צבע לכל תחום), ומתחתיהם הספרים לפי סדר. בחירת ספר פותחת את פרקיו */
export default function LibraryShelves() {
  const [corpus, setCorpus] = useState<Corpus>("TANAKH");
  const [openBook, setOpenBook] = useState<string | null>(null);
  // התקדמות אישית ליד שם הספר (פרקים/עמודים שהושלמו)
  const refs = statsStore.use().refs;
  const learned = useMemo(() => new Set(Object.keys(refs).filter((k) => refs[k]?.completedAt)), [refs]);
  const groups = groupBooks(BOOKS.filter((b) => b.corpus === corpus));
  const color = CORPUS_STYLE[corpus].color;

  return (
    <section aria-labelledby="home-library">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="home-library" className="font-serif text-4xl font-bold">
          הספרייה
        </h2>
        <Link href="/library" className="font-semibold text-accent underline-offset-4 hover:underline">
          אינדקס כל הספרים
        </Link>
      </div>
      <div role="tablist" aria-label="תחומי הספרייה" className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-x-6 md:grid-cols-4">
        {CORPORA.map((c) => {
          const on = corpus === c.id;
          return (
            <button
              key={c.id}
              role="tab"
              aria-selected={on}
              aria-controls="library-books"
              onClick={() => {
                setCorpus(c.id);
                setOpenBook(null);
              }}
              className={`press flex flex-col items-start border-t-4 px-3 pb-3 pt-3 text-start ${on ? "bg-surface-2" : "hover:bg-surface-2"}`}
              style={{ borderColor: CORPUS_STYLE[c.id].color }}
            >
              <span className="font-serif text-xl font-bold sm:text-2xl">{CORPUS_LABELS[c.id]}</span>
              <span className="mt-1 text-sm leading-snug text-muted">{c.desc}</span>
            </button>
          );
        })}
      </div>

      <div id="library-books" role="tabpanel" aria-label={CORPUS_LABELS[corpus]} key={corpus} className="animate-pop mt-10 space-y-10">
        {groups.map((g) => {
          const open = g.books.find((b) => b.en === openBook);
          return (
            <div key={g.group}>
              <h3 className="border-b border-line pb-2 font-semibold">
                {g.group} <span className="font-normal text-muted">({g.books.length})</span>
              </h3>
              <ul className="mt-2 grid grid-cols-2 gap-x-4 sm:grid-cols-3 lg:grid-cols-5">
                {g.books.map((b) => {
                  const pct = spinePct(b, learned);
                  const isOpen = openBook === b.en;
                  return (
                    <li key={b.en}>
                      <button
                        onClick={() => setOpenBook(isOpen ? null : b.en)}
                        aria-expanded={isOpen}
                        title={b.corpus === "BAVLI" ? `${toHebrewNumeral(Number(b.lastDaf!.slice(0, -1)), false)} דפים` : `${b.chapters} ${sectionNounPlural(b)}`}
                        className="press flex min-h-11 w-full items-center gap-2 py-1.5 text-start font-serif text-lg leading-snug hover:text-accent"
                        style={isOpen ? { color } : undefined}
                      >
                        <Icon name={bookMotif(b)} className="shrink-0 text-base text-muted" />
                        <span className={isOpen ? "font-bold underline decoration-2 underline-offset-[6px]" : ""}>{b.he}</span>
                        {pct > 0 && (
                          <span className="font-sans text-xs text-muted" data-spine-progress={pct}>
                            {pct}%<span className="sr-only"> נלמד</span>
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {open && (
                <div className="animate-pop mt-3 border-t-4 bg-surface-2 p-4 sm:p-6" style={{ borderColor: color }}>
                  <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-serif text-2xl font-bold">{open.he}</p>
                    <p className="text-sm text-muted">{open.corpus === "BAVLI" ? "בחרו דף ועמוד ( . = ע״א , : = ע״ב )" : `בחרו ${sectionNoun(open)}`}</p>
                  </div>
                  <SectionGrid book={open} done={learned} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
