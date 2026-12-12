"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BOOKS, CORPUS_LABELS, CORPUS_STYLE, groupBooks, type Book, type Corpus } from "@/lib/catalog";
import { SectionGrid } from "@/components/LibraryShelves";
import RefJumpBar from "@/components/RefJumpBar";
import { useRouter } from "next/navigation";
import { fromHebrewNumeral, makeUrlRef, searchBooks, studyHref } from "@/lib/refs";
import { bookSections } from "@/lib/catalog";
import { quickDafJump } from "@/lib/reading-tools";
import { toast } from "@/lib/toast";
import { statsStore } from "@/lib/stats";

const CORPORA: Corpus[] = ["TANAKH", "MISHNAH", "BAVLI", "YERUSHALMI", "TOSEFTA", "MIDRASH", "HALAKHA"];

export default function NavPanel({ currentBook, onNavigate }: { currentBook?: Book; onNavigate?: () => void }) {
  const [corpus, setCorpus] = useState<Corpus>(currentBook?.corpus ?? "TANAKH");
  const [openBook, setOpenBook] = useState<string | null>(currentBook?.en ?? null);
  const [filter, setFilter] = useState("");
  const router = useRouter();
  const [quick, setQuick] = useState("");
  /** קפיצה מהירה בתוך הספר הנוכחי: "כא:" = דף כ״א עמוד ב׳ (גמרא), "יד" = פרק י״ד (שאר הספרים) */
  const quickGo = () => {
    if (!currentBook) return;
    const sections = bookSections(currentBook);
    let section: string | null = null;
    if (currentBook.corpus === "BAVLI") {
      const j = quickDafJump(quick, fromHebrewNumeral);
      if (j) section = `${j.daf}${j.amud}`;
    } else {
      const n = fromHebrewNumeral(quick.replace(/["״׳'.:]/g, "").trim());
      if (n) section = String(n);
    }
    if (section && sections.includes(section)) {
      router.push(studyHref(makeUrlRef(currentBook, section)));
      onNavigate?.();
      setQuick("");
    } else toast(`אין ״${quick.trim()}״ ב${currentBook.he}`, "⚠️");
  };
  // פרקים/עמודים שסיימתם — מסומנים ברשת הניווט
  const refs = statsStore.use().refs;
  const learned = useMemo(() => new Set(Object.keys(refs).filter((k) => refs[k]?.completedAt)), [refs]);

  const groups = useMemo(() => groupBooks(BOOKS.filter((b) => b.corpus === corpus)), [corpus]);
  const filtered = useMemo(() => (filter.trim() ? searchBooks(filter, 20) : null), [filter]);

  const bookRow = (b: Book) => {
    const isOpen = openBook === b.en;
    const isCurrent = currentBook?.en === b.en;
    return (
      <li key={b.en}>
        <button
          onClick={() => setOpenBook(isOpen ? null : b.en)}
          aria-expanded={isOpen}
          className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-start font-serif transition hover:-translate-x-0.5 hover:bg-surface-2 ${
            isCurrent ? "font-bold text-accent" : ""
          }`}
        >
          <span>{b.he}</span>
          <span className="flex items-center gap-1.5 font-sans text-[11px] text-muted">
            {filtered && CORPUS_LABELS[b.corpus]}
            <svg viewBox="0 0 24 24" className={`h-3.5 w-3.5 transition ${isOpen ? "-rotate-90" : "rotate-90"}`} fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m9 6 6 6-6 6" />
            </svg>
          </span>
        </button>
        {isOpen && (
          <div className="animate-pop px-1 pb-3 pt-1">
            <SectionGrid book={b} onPick={onNavigate} done={learned} />
          </div>
        )}
      </li>
    );
  };

  return (
    <div className="flex h-full flex-col">
      <div className="space-y-3 border-b border-line p-3">
        <RefJumpBar compact />
        {currentBook && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              quickGo();
            }}
            className="flex gap-1"
          >
            <input
              value={quick}
              onChange={(e) => setQuick(e.target.value)}
              placeholder={currentBook.corpus === "BAVLI" ? `קפיצה ב${currentBook.he}: ״כא:״ או ״ב.״` : `קפיצה ב${currentBook.he}: ״יד״`}
              aria-label="קפיצה מהירה בתוך הספר"
              className="min-w-0 flex-1 rounded-lg border border-line bg-bg px-3 py-1.5 text-sm outline-none focus:border-accent"
              data-quick-jump
            />
            <button type="submit" className="press rounded-lg bg-accent-soft px-3 text-sm font-semibold" disabled={!quick.trim()}>
              ←
            </button>
          </form>
        )}
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="סינון ספרים…"
          aria-label="סינון ספרים"
          className="w-full rounded-lg border border-line bg-bg px-3 py-1.5 text-sm outline-none focus:border-accent"
        />
        {!filtered && (
          <div role="tablist" className="grid grid-cols-4 gap-1 text-xs [&>*:nth-child(n+5)]:col-span-1">
            {CORPORA.map((c) => (
              <button
                key={c}
                role="tab"
                aria-selected={corpus === c}
                onClick={() => setCorpus(c)}
                className={`press flex flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 transition ${corpus === c ? "font-semibold text-white shadow" : "bg-surface-2 text-muted hover:text-ink"}`}
                style={corpus === c ? { background: `color-mix(in oklab, ${CORPUS_STYLE[c].color} 62%, black)` } : undefined}
              >
                <span className="text-base leading-none">{CORPUS_STYLE[c].icon}</span>
                <span>{CORPUS_LABELS[c].replace("תלמוד ", "").replace("מדרש רבה", "מדרש")}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="scrollbar-thin flex-1 overflow-y-auto p-2">
        {filtered ? (
          filtered.length ? (
            <ul>{filtered.map(bookRow)}</ul>
          ) : (
            <p className="p-3 text-sm text-muted">לא נמצאו ספרים</p>
          )
        ) : (
          groups.map((g) => (
            <div key={g.group} className="mb-3">
              <p className="px-2 pb-1 pt-2 text-xs font-semibold text-muted">{g.group}</p>
              <ul>{g.books.map(bookRow)}</ul>
            </div>
          ))
        )}
      </div>
      <div className="border-t border-line p-3 text-center text-xs">
        <Link href="/" className="text-muted hover:text-ink">
          → חזרה לספרייה
        </Link>
      </div>
    </div>
  );
}
