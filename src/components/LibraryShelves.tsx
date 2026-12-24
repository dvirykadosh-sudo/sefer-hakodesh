"use client";

import Link from "next/link";
import { perakimOf } from "@/lib/perakim";
import { useMemo, useState } from "react";
import { BOOKS, CORPUS_LABELS, CORPUS_STYLE, bookSize, groupBooks, listAmudim, sectionNoun, sectionNounPlural, type Book, type Corpus, bookSections } from "@/lib/catalog";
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
                <Link onClick={onPick} href={studyHref(p.segment > 1 ? `${makeUrlRef(book, p.section)}.${p.segment}` : makeUrlRef(book, p.section))} className="press inline-block rounded-full border border-line px-3 py-1 text-sm hover:border-accent hover:text-accent" title={sectionLabelHe(book, p.section)}>
                  <span className="text-muted">{toHebrewNumeral(p.n)}</span> {p.he}
                </Link>
              </li>
            ))}
          </ol>
        </details>
      )}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-1.5">
        {dafs.map((d) => (
          <div key={d} className="flex overflow-hidden rounded-lg border border-line bg-surface text-sm transition hover:-translate-y-0.5 hover:shadow-md">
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
          className={`${done?.has(makeUrlRef(book, String(ch))) ? "learned-cell " : ""}press rounded-lg border border-line bg-surface py-1 text-center font-serif text-sm transition hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-bg hover:shadow-md`}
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

/** שם קצר לשדרת הספר: הקורפוס כבר מסומן בלשונית ובכותרת המדף */
export function spineLabel(book: Book): string {
  const short = book.he.replace(/^רמב״ם הלכות /, "").replace(/^שולחן ערוך /, "").replace(/^תוספתא /, "");
  // שמות ארוכים (״תפילין ומזוזה וספר תורה״) — עד 3 מילים על השדרה; השם המלא בכותרת ובכרטיס
  const words = short.split(" ");
  return words.length > 3 ? `${words.slice(0, 2).join(" ")}…` : short;
}

function spineStyle(book: Book, i: number): React.CSSProperties {
  const color = CORPUS_STYLE[book.corpus].color;
  const size = bookSize(book);
  const letters = spineLabel(book).replace(/\s/g, "").length;
  const h = Math.max(6.5 + Math.min(4, Math.sqrt(size) * 0.35), letters * 0.95 + 2.6);
  const mix = [100, 82, 92, 74, 88][i % 5];
  return {
    height: `${h}rem`,
    width: `${2.35 + (i % 3) * 0.3}rem`,
    background: `linear-gradient(90deg, color-mix(in oklab, ${color} ${mix}%, black 8%), color-mix(in oklab, ${color} ${mix}%, white))`,
    ["--i" as string]: i,
  };
}

export default function LibraryShelves() {
  const [corpus, setCorpus] = useState<Corpus>("TANAKH");
  const [openBook, setOpenBook] = useState<string | null>(null);
  // התקדמות אישית על השדרה (פרקים/עמודים שהושלמו)
  const refs = statsStore.use().refs;
  const learned = useMemo(() => new Set(Object.keys(refs).filter((k) => refs[k]?.completedAt)), [refs]);
  const groups = groupBooks(BOOKS.filter((b) => b.corpus === corpus));

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-bold">הספרייה 📚</h2>
          <p className="mt-1 text-sm text-muted">שלפו ספר מהמדף ובחרו פרק או דף</p>
        </div>
        <div role="tablist" className="flex flex-wrap gap-1.5">
          {CORPORA.map((c) => {
            const on = corpus === c.id;
            return (
              <button
                key={c.id}
                role="tab"
                aria-selected={on}
                onClick={() => {
                  setCorpus(c.id);
                  setOpenBook(null);
                }}
                className="press group flex items-center gap-2 rounded-2xl border-2 px-4 py-2 text-sm transition"
                style={{
                  borderColor: on ? CORPUS_STYLE[c.id].color : "var(--line)",
                  background: on ? `color-mix(in oklab, ${CORPUS_STYLE[c.id].color} 14%, var(--surface))` : "var(--surface)",
                  color: on ? `color-mix(in oklab, ${CORPUS_STYLE[c.id].color} 55%, var(--ink))` : undefined,
                }}
              >
                <span className={`text-lg transition-transform group-hover:scale-125 ${on ? "animate-bounce-soft" : ""}`}>{CORPUS_STYLE[c.id].icon}</span>
                <span className="font-semibold">{CORPUS_LABELS[c.id]}</span>
                <span className="hidden text-xs opacity-90 md:inline">{c.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div key={corpus} className={groups.length > 6 ? "grid items-start gap-6 md:grid-cols-2" : "space-y-8"}>
        {groups.map((g, gi) => {
          const open = g.books.find((b) => b.en === openBook);
          return (
            <div key={g.group} className="animate-fade-up rounded-3xl border border-line bg-surface p-5 shadow-sm" style={{ ["--i" as string]: gi }}>
              <h3 className="mb-2 flex items-center gap-2 font-serif text-lg font-bold">
                <span className="h-3 w-3 rounded-full" style={{ background: CORPUS_STYLE[corpus].color }} />
                {g.group}
                <span className="rounded-full bg-surface-2 px-2 font-sans text-xs font-normal text-muted">{g.books.length} ספרים</span>
              </h3>
              <div className="scrollbar-thin overflow-x-auto pb-1 pt-5">
                <div className="flex min-w-max items-end gap-1.5 px-2">
                  {g.books.map((b, i) => {
                    const pct = spinePct(b, learned);
                    return (
                    <button
                      key={b.en}
                      onClick={() => setOpenBook(openBook === b.en ? null : b.en)}
                      aria-label={pct ? `${b.he} — למדתם ${pct}%` : b.he}
                      aria-expanded={openBook === b.en}
                      title={`${b.he} · ${b.corpus === "BAVLI" ? `${toHebrewNumeral(Number(b.lastDaf!.slice(0, -1)), false)} דפים` : `${b.chapters} ${sectionNounPlural(b)}`}`}
                      className="book-spine relative animate-pop flex flex-col items-center justify-center font-serif text-[0.95rem] font-bold text-white [text-shadow:0_1px_2px_rgba(0,0,0,.35)]"
                      style={spineStyle(b, i)}
                    >
                      {[...spineLabel(b)].map((ch, k) => (ch === " " ? <span key={k} className="h-1.5" /> : <span key={k} aria-hidden>{ch}</span>))}
                      {pct > 0 && (
                        <span aria-hidden className="absolute inset-x-1 bottom-1 h-1.5 overflow-hidden rounded-full bg-black/30" data-spine-progress={pct}>
                          <span className="block h-full rounded-full bg-[var(--gold)]" style={{ width: `${Math.max(6, pct)}%` }} />
                        </span>
                      )}
                    </button>
                    );
                  })}
                  <span aria-hidden className="ms-3 self-end pb-0.5 text-2xl">🪴</span>
                </div>
                <div className="wood-shelf mt-0" />
              </div>
              {open && (
                <div className="animate-pop mt-5 rounded-2xl border-2 p-4" style={{ borderColor: CORPUS_STYLE[corpus].color, background: `color-mix(in oklab, ${CORPUS_STYLE[corpus].color} 6%, var(--bg))` }}>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="font-serif text-2xl font-bold" style={{ color: CORPUS_STYLE[corpus].color }}>
                      {open.he}
                    </p>
                    <p className="text-xs text-muted">{open.corpus === "BAVLI" ? "בחרו דף ועמוד ( . = ע״א , : = ע״ב )" : `בחרו ${sectionNoun(open)} ✨`}</p>
                  </div>
                  <SectionGrid book={open} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
