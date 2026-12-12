"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BOOKS,
  CORPORA,
  CORPUS_LABELS,
  CORPUS_STYLE,
  bookSections,
  bookSize,
  bookUrlTitle,
  groupBooks,
  type Book,
  type Corpus,
} from "@/lib/catalog";
import { statsStore } from "@/lib/stats";
import { createContext, useContext, useMemo, useState } from "react";
import { bookFact } from "@/lib/lashon";
import { favoriteBooksStore, toggleFavoriteBook } from "@/lib/library-prefs";
import { loadHistory } from "@/lib/progress";
import { parseUrlRef } from "@/lib/refs";
import { createLocalStore, useClientValue } from "@/lib/local-store";
import { toast } from "@/lib/toast";

type Sort = "traditional" | "alpha" | "size";
const SORTS: { id: Sort; label: string }[] = [
  { id: "traditional", label: "סדר מסורתי" },
  { id: "alpha", label: "א–ב" },
  { id: "size", label: "לפי גודל" },
];

/** תצוגת כרטיסים או רשימה */
const viewStore = createLocalStore<"grid" | "list">("sefer:library-view", "grid", (raw) => (raw === "list" ? "list" : "grid"));

/** ניווט במקלדת בין הספרים: ימינה/שמאלה — הבא/הקודם, למעלה/למטה — השורה הסמוכה, Home/End */
function onBooksKey(e: React.KeyboardEvent<HTMLElement>) {
  const cur = e.target as HTMLElement;
  if (!cur.matches("[data-book-link]")) return;
  const all = [...e.currentTarget.querySelectorAll<HTMLElement>("[data-book-link]")];
  const i = all.indexOf(cur);
  let next: HTMLElement | undefined;
  const r = cur.getBoundingClientRect();
  const nearest = (cands: HTMLElement[]) => {
    if (!cands.length) return undefined;
    const top = cands[0].getBoundingClientRect().top;
    return cands.filter((c) => Math.abs(c.getBoundingClientRect().top - top) < 4).sort((a, b) => Math.abs(a.getBoundingClientRect().left - r.left) - Math.abs(b.getBoundingClientRect().left - r.left))[0];
  };
  switch (e.key) {
    case "ArrowLeft":
      next = all[i + 1];
      break;
    case "ArrowRight":
      next = all[i - 1];
      break;
    case "ArrowDown":
      next = nearest(all.slice(i + 1).filter((c) => c.getBoundingClientRect().top > r.top + 4));
      break;
    case "ArrowUp":
      next = nearest(all.slice(0, i).reverse().filter((c) => c.getBoundingClientRect().top < r.top - 4));
      break;
    case "Home":
      next = all[0];
      break;
    case "End":
      next = all[all.length - 1];
      break;
    default:
      return;
  }
  if (next) {
    e.preventDefault();
    next.focus();
    next.scrollIntoView({ block: "nearest" });
  }
}

const plain = (s: string) => s.replace(/[״"׳']/g, "").toLowerCase();

function recentBooks(): string[] {
  const out: string[] = [];
  for (const h of loadHistory()) {
    const b = parseUrlRef(h.urlRef)?.book;
    if (b && !out.includes(b.en)) out.push(b.en);
    if (out.length >= 6) break;
  }
  return out;
}

/** מחלוקות לכל ספר (מהשרת) והתקדמות אישית לכל ספר (מהדפדפן) — משותפים לכל הכרטיסים */
const ChipData = createContext<{
  disputes: Record<string, number>;
  studied: Map<string, number>;
}>({ disputes: {}, studied: new Map() });

function BookChip({ b, fav }: { b: Book; fav: boolean }) {
  const st = CORPUS_STYLE[b.corpus];
  const { disputes, studied } = useContext(ChipData);
  const nDisputes = disputes[b.en] ?? 0;
  const nStudied = studied.get(b.en) ?? 0;
  const total = nStudied ? bookSections(b).length : 0;
  return (
    <li className="group relative">
      <Link
        href={`/book/${bookUrlTitle(b)}`}
        data-book-link
        className="press flex h-full items-center justify-between gap-2 rounded-2xl border-2 border-line bg-surface px-3 py-2 transition hover:-translate-y-0.5 hover:border-accent hover:shadow-md"
        style={{ borderInlineStartColor: st.color, borderInlineStartWidth: 5 }}
      >
        <span>
          <b className="font-serif text-lg">{b.he}</b>
          <span className="block text-[11px] text-muted">
            {bookFact(b)}
            {nDisputes > 0 && (
              <span title={`${nDisputes} מחלוקות ממופות`}>
                {" "}
                · ⚖️ {nDisputes}
              </span>
            )}
          </span>
          {nStudied > 0 && total > 0 && (
            <span
              className="mt-1 block h-1 w-full overflow-hidden rounded-full bg-surface-2"
              title={`למדתם ${nStudied} מתוך ${total}`}
              data-book-progress
            >
              <span
                className="block h-full rounded-full"
                style={{
                  width: `${Math.max(4, Math.min(100, (nStudied / total) * 100))}%`,
                  background: st.color,
                }}
              />
            </span>
          )}
        </span>
      </Link>
      <button
        type="button"
        onClick={() =>
          toast(
            toggleFavoriteBook(b.en)
              ? `${b.he} נוסף למועדפים`
              : `${b.he} הוסר מהמועדפים`,
            "★",
          )
        }
        aria-pressed={fav}
        aria-label={`${fav ? "הסרה מהמועדפים" : "הוספה למועדפים"}: ${b.he} (${CORPUS_LABELS[b.corpus]})`}
        className={`absolute end-2 top-2 text-lg leading-none transition ${fav ? "text-accent" : "text-muted opacity-0 focus:opacity-100 group-hover:opacity-100"}`}
      >
        {fav ? "★" : "☆"}
      </button>
    </li>
  );
}

export default function LibraryIndex({
  initialCorpus,
  initialQ,
  disputeCounts = {},
}: {
  initialCorpus: Corpus | null;
  initialQ: string;
  disputeCounts?: Record<string, number>;
}) {
  const stats = statsStore.use();
  const studied = useMemo(() => {
    const m = new Map<string, number>();
    for (const key of Object.keys(stats.refs)) {
      const b = parseUrlRef(key)?.book;
      if (b) m.set(b.en, (m.get(b.en) ?? 0) + 1);
    }
    return m;
  }, [stats]);
  const chipData = useMemo(
    () => ({ disputes: disputeCounts, studied }),
    [disputeCounts, studied],
  );
  const [corpus, setCorpus] = useState<Corpus | null>(initialCorpus);
  const [q, setQ] = useState(initialQ);
  const [sort, setSort] = useState<Sort>("traditional");
  const view = viewStore.use();
  const favs = favoriteBooksStore.use();
  const recent = useClientValue(recentBooks, [] as string[]);
  const router = useRouter();

  const list = useMemo(() => {
    const qq = plain(q.trim());
    let l = BOOKS.filter(
      (b) =>
        (!corpus || b.corpus === corpus) &&
        (!qq ||
          plain(b.he).includes(qq) ||
          b.en.toLowerCase().includes(qq) ||
          (b.aliases ?? []).some((a) => plain(a).includes(qq))),
    );
    if (sort === "alpha")
      l = [...l].sort((a, b) => a.he.localeCompare(b.he, "he"));
    if (sort === "size") l = [...l].sort((a, b) => bookSize(b) - bookSize(a));
    return l;
  }, [corpus, q, sort]);

  const groups = useMemo(() => {
    if (sort === "traditional") {
      const out: { title: string; books: Book[] }[] = [];
      for (const c of CORPORA) {
        const bs = list.filter((b) => b.corpus === c);
        for (const g of groupBooks(bs))
          out.push({
            title: `${CORPUS_LABELS[c]} · ${g.group}`,
            books: g.books,
          });
      }
      return out;
    }
    if (sort === "alpha") {
      const map = new Map<string, Book[]>();
      for (const b of list) {
        const k = b.he[0];
        map.set(k, [...(map.get(k) ?? []), b]);
      }
      return [...map.entries()].map(([k, books]) => ({ title: k, books }));
    }
    return [{ title: "מהגדול לקטן", books: list }];
  }, [list, sort]);

  const byEn = (en: string) => BOOKS.find((b) => b.en === en);
  const favBooks = favs.map(byEn).filter((b): b is Book => !!b);
  const recentList = recent.map(byEn).filter((b): b is Book => !!b);

  const randomBook = () => {
    const pool = list.length ? list : BOOKS;
    const b = pool[Math.floor(Math.random() * pool.length)];
    router.push(`/book/${bookUrlTitle(b)}`);
  };

  return (
    <ChipData.Provider value={chipData}>
      <div className="mt-5">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="lib-q" className="sr-only">
            חיפוש ספר
          </label>
          <input
            id="lib-q"
            value={q}
            onChange={(e) => setQ(e.target.value.slice(0, 40))}
            placeholder="חיפוש ספר: ברכות, ישעיה, הלכות שבת…"
            className="min-w-0 flex-1 rounded-2xl border-2 border-line bg-surface px-4 py-2.5 font-serif text-lg outline-none focus:border-accent"
          />
          <button
            type="button"
            onClick={randomBook}
            className="press rounded-2xl border-2 border-line px-4 py-2.5 hover:border-accent"
          >
            🎲 ספר אקראי
          </button>
        </div>
        <div
          className="mt-3 flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="סינון לפי תחום"
        >
          {[null, ...CORPORA].map((c) => (
            <button
              key={c ?? "all"}
              type="button"
              aria-pressed={corpus === c}
              onClick={() => setCorpus(c)}
              className={`press rounded-full border-2 px-3 py-1 text-xs ${corpus === c ? "border-accent bg-accent-soft font-bold" : "border-line"}`}
            >
              {c ? `${CORPUS_STYLE[c].icon} ${CORPUS_LABELS[c]}` : "הכול"}
            </button>
          ))}
          <span className="mx-2 h-5 w-px bg-line" aria-hidden />
          {SORTS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={sort === s.id}
              onClick={() => setSort(s.id)}
              className={`press rounded-full border-2 px-3 py-1 text-xs ${sort === s.id ? "border-accent bg-accent-soft font-bold" : "border-line"}`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted" aria-live="polite">
            {list.length} ספרים <span className="hidden text-xs sm:inline">· חיצים במקלדת למעבר בין הספרים</span>
          </p>
          <div role="group" aria-label="תצוגה" className="flex gap-1 text-xs" data-library-view={view}>
            {(
              [
                ["grid", "▦ כרטיסים"],
                ["list", "☰ רשימה"],
              ] as const
            ).map(([v, label]) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => viewStore.set(v)} className={`press rounded-full border-2 px-3 py-1 ${view === v ? "border-accent bg-accent-soft font-bold" : "border-line"}`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {!q && !corpus && (favBooks.length > 0 || recentList.length > 0) && (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {favBooks.length > 0 && (
              <section aria-labelledby="lib-fav">
                <h2 id="lib-fav" className="font-bold">
                  ★ המועדפים שלי
                </h2>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                  {favBooks.map((b) => (
                    <BookChip key={b.en} b={b} fav />
                  ))}
                </ul>
              </section>
            )}
            {recentList.length > 0 && (
              <section aria-labelledby="lib-recent">
                <h2 id="lib-recent" className="font-bold">
                  🕘 ספרים אחרונים
                </h2>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                  {recentList.map((b) => (
                    <BookChip key={b.en} b={b} fav={favs.includes(b.en)} />
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        {sort === "alpha" && groups.length > 1 && (
          <nav
            aria-label="אותיות"
            className="sticky top-16 z-10 mt-4 flex flex-wrap gap-1 rounded-2xl bg-bg/90 py-2 backdrop-blur"
          >
            {groups.map((g) => (
              <a
                key={g.title}
                href={`#letter-${g.title}`}
                className="press rounded-lg border border-line px-2 font-serif hover:border-accent"
              >
                {g.title}
              </a>
            ))}
          </nav>
        )}

        {sort === "traditional" && groups.length > 2 && (
          <nav aria-label="קפיצה לחלק" className="sticky top-16 z-10 mt-4 flex gap-1 overflow-x-auto rounded-2xl bg-bg/90 py-2 text-xs backdrop-blur" data-group-nav>
            {groups.map((g, i) => (
              <a key={g.title} href={`#grp-${i}`} className="press shrink-0 rounded-lg border border-line px-2 py-1 hover:border-accent">
                {g.title.split(" · ").pop()}
              </a>
            ))}
          </nav>
        )}

        <div className="mt-4 space-y-6" onKeyDown={onBooksKey}>
          {groups.map((g, gi) => (
            <section
              key={g.title}
              id={sort === "alpha" ? `letter-${g.title}` : sort === "traditional" ? `grp-${gi}` : undefined}
              aria-label={g.title}
              className="scroll-mt-28"
            >
              <h2 className="orn-rule font-serif text-xl font-bold">
                {g.title}
              </h2>
              <ul className={`mt-2 grid gap-2 ${view === "list" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-[repeat(auto-fill,minmax(11rem,1fr))]"}`}>
                {g.books.map((b) => (
                  <BookChip key={b.en} b={b} fav={favs.includes(b.en)} />
                ))}
              </ul>
            </section>
          ))}
          {!list.length && (
            <p className="text-muted">
              לא נמצא ספר. נסו שם אחר או{" "}
              <Link
                href={`/ask?q=${encodeURIComponent(q)}`}
                className="underline"
              >
                שאלו
              </Link>
              .
            </p>
          )}
        </div>
      </div>
    </ChipData.Provider>
  );
}
