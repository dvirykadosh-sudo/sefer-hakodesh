"use client";

import { countOf } from "@/lib/count";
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
import { createContext, Suspense, useContext, useLayoutEffect, useMemo, useRef, useState } from "react";
import { motionOk } from "@/lib/motion";
import { bookMinutes, bookWhen, inBand, TIME_BANDS, type Band } from "@/lib/book-when";
import MyShelves, { ReadingNow } from "./MyShelves";
import Peek from "./Peek";
import { bookFact } from "@/lib/lashon";
import { favoriteBooksStore, toggleFavoriteBook } from "@/lib/library-prefs";
import { loadHistory } from "@/lib/progress";
import { parseUrlRef } from "@/lib/refs";
import { createLocalStore, useClientValue } from "@/lib/local-store";
import { toast } from "@/lib/toast";
import BookCover from "@/components/ui/BookCover";
import Icon from "@/components/ui/Icon";

/** שורה אחת על כל תחום, לראש המדף */
const CORPUS_ABOUT: Record<Corpus, string> = {
  TANAKH: "תורה, נביאים וכתובים, עם רש״י, רמב״ן, אבן עזרא ושאר המפרשים.",
  MISHNAH: "שישה סדרים, עם ברטנורא ותוספות יום טוב.",
  BAVLI: "כל המסכתות לפי דפים, גם בצורת הדף עם רש״י ותוספות.",
  YERUSHALMI: "תלמודה של ארץ ישראל, לפי פרקים.",
  TOSEFTA: "דברי התנאים שלא נכללו במשנה, לפי סדרי המשנה.",
  MIDRASH: "מדרשי ההלכה והאגדה של חז״ל.",
  HALAKHA: "משנה תורה לרמב״ם, שולחן ערוך וספרי הפסיקה.",
  MACHSHAVA: "ספרי מוסר, אמונה ומחשבה.",
};

type Sort = "traditional" | "alpha" | "size" | "when";
const SORTS: { id: Sort; label: string }[] = [
  { id: "traditional", label: "סדר מסורתי" },
  { id: "alpha", label: "א–ב" },
  { id: "size", label: "לפי גודל" },
  { id: "when", label: "לפי זמן החיבור" },
];

/** תצוגת כרטיסים או רשימה */
const viewStore = createLocalStore<"grid" | "list" | "big">("sefer:library-view", "grid", (raw) => (raw === "list" || raw === "big" ? raw : "grid"));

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

const BOOK_GRID = "grid grid-cols-3 gap-x-4 gap-y-7 sm:grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] sm:gap-x-6";

const BIG_GRID = "grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-10";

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
  done: Map<string, number>;
  peek: (b: Book) => void;
}>({ disputes: {}, studied: new Map(), done: new Map(), peek: () => {} });

function BookChip({ b, fav, list = false }: { b: Book; fav: boolean; list?: boolean }) {
  const st = CORPUS_STYLE[b.corpus];
  const { disputes, studied, done, peek } = useContext(ChipData), hold = useRef<ReturnType<typeof setTimeout> | null>(null), held = useRef(false);
  const drop = () => { if (hold.current) clearTimeout(hold.current); };
  const complete = (done.get(b.en) ?? 0) >= 1 && (done.get(b.en) ?? 0) >= bookSections(b).length;
  const nDisputes = disputes[b.en] ?? 0;
  const nStudied = studied.get(b.en) ?? 0;
  const total = nStudied ? bookSections(b).length : 0;
  const facts = (
    <span className={list ? "text-sm text-muted" : "mt-3 block text-center text-xs text-muted"}>
      {!list && <b className="mb-0.5 block font-serif text-base text-ink">{b.he}</b>}
      {bookFact(b)}
      {nDisputes > 0 && <span className="block">{countOf(nDisputes, "מחלוקות")}</span>}
    </span>
  );
  const progress = nStudied > 0 && total > 0 && (
    <span className="mt-2 block h-1 w-full overflow-hidden rounded-full bg-surface-2" title={`למדתם ${nStudied} מתוך ${total}`} data-book-progress>
      <span className="block h-full rounded-full" style={{ width: `${Math.max(4, Math.min(100, (nStudied / total) * 100))}%`, background: st.color }} />
    </span>
  );
  return (
    <li className="group relative" data-bk={b.en} data-done={complete || undefined}
      onPointerDown={(e) => { if (e.button) return; held.current = false; drop(); hold.current = setTimeout(() => { held.current = true; peek(b); }, 550); }}
      onPointerUp={drop} onPointerCancel={drop} onPointerLeave={drop} onDragStart={drop} onContextMenu={(e) => { if (held.current) e.preventDefault(); }}
      onClickCapture={(e) => { if (held.current) { e.preventDefault(); e.stopPropagation(); held.current = false; } }}>
      <Link href={`/book/${bookUrlTitle(b)}`} data-book-link className={list ? "flex h-full items-baseline justify-between gap-3 border-b border-line py-2.5 pe-10 hover:text-accent" : "block h-full rounded-lg"}>
        {list ? <b className="font-serif text-xl">{b.he}</b> : <BookCover en={b.en} he={b.he} corpus={b.corpus} group={b.group} />}
        {complete && !list && <span className="bf-gold bf-s">הושלם</span>}
        {facts}
        {progress}
      </Link>
      <button
        type="button"
        onClick={() => toast(toggleFavoriteBook(b.en) ? `${b.he} נוסף למועדפים` : `${b.he} הוסר מהמועדפים`, "★")}
        aria-pressed={fav}
        aria-label={`${fav ? "הסרה מהמועדפים" : "הוספה למועדפים"}: ${b.he} (${CORPUS_LABELS[b.corpus]})`}
        className={`absolute flex h-9 w-9 items-center justify-center rounded-full transition ${list ? "end-0 top-1 text-muted" : "end-1.5 top-1.5 bg-black/45 text-[#f3dfab]"} ${fav ? "" : "opacity-0 focus:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-70"}`}
      >
        <Icon name="star" filled={fav} />
      </button>
    </li>
  );
}

export default function LibraryIndex({
  disputeCounts = {},
}: {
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
  const done = useMemo(() => { const m = new Map<string, number>(); for (const [k, r] of Object.entries(stats.refs)) { const b = r.completedAt ? parseUrlRef(k)?.book : null; if (b) m.set(b.en, (m.get(b.en) ?? 0) + 1); } return m; }, [stats]);
  const [peeked, setPeek] = useState<Book | null>(null), [band, setBand] = useState<Band | "">(""), [coll, setColl] = useState(false);
  const chipData = useMemo(
    () => ({ disputes: disputeCounts, studied, done, peek: setPeek }),
    [disputeCounts, studied, done],
  );
  const [corpus, setCorpus] = useState<Corpus | null>(null);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("traditional");
  // הסינון שבכתובת (‎?corpus=‎, ‎?q=‎) מוחל אחרי הטעינה, כדי שהדף עצמו ייבנה מראש
  useLayoutEffect(() => { const p = new URLSearchParams(location.search), c = p.get("corpus") as Corpus; if (CORPORA.includes(c)) setCorpus(c); const t = p.get("q"); if (t) setQ(t.slice(0, 40)); }, []);
  const view = viewStore.use();
  const barRef = useRef<HTMLDivElement>(null);
  const favs = favoriteBooksStore.use();
  const recent = useClientValue(recentBooks, [] as string[]);
  const router = useRouter();

  const list = useMemo(() => {
    const qq = plain(q.trim());
    let l = BOOKS.filter(
      (b) =>
        (!corpus || b.corpus === corpus) &&
        (!band || inBand(bookMinutes(b, bookSections(b).length), band)) &&
        (!qq ||
          plain(b.he).includes(qq) ||
          b.en.toLowerCase().includes(qq) ||
          (b.aliases ?? []).some((a) => plain(a).includes(qq))),
    );
    if (sort === "alpha")
      l = [...l].sort((a, b) => a.he.localeCompare(b.he, "he"));
    if (sort === "size") l = [...l].sort((a, b) => bookSize(b) - bookSize(a));
    return l;
  }, [corpus, q, sort, band]);

  const shelves = useMemo<{ key: string; title: string; corpus?: Corpus; groups: { title: string; books: Book[] }[] }[]>(() => {
    if (sort === "traditional")
      return CORPORA.flatMap((c) => {
        const bs = list.filter((b) => b.corpus === c);
        return bs.length ? [{ key: c, title: CORPUS_LABELS[c], corpus: c, groups: groupBooks(bs).map((g) => ({ title: g.group, books: g.books })) }] : [];
      });
    if (sort === "alpha") {
      const map = new Map<string, Book[]>();
      for (const b of list) map.set(b.he[0], [...(map.get(b.he[0]) ?? []), b]);
      return [...map.entries()].map(([k, books]) => ({ key: k, title: k, groups: [{ title: "", books }] }));
    }
    if (sort === "when") {
      const map = new Map<string, { at: number; books: Book[] }>();
      for (const b of list) { const w = bookWhen(b), e = map.get(w.label) ?? { at: w.at, books: [] }; e.books.push(b); map.set(w.label, e); }
      return [...map.entries()].sort((a, b) => a[1].at - b[1].at).map(([k, v]) => ({ key: `t${v.at}`, title: k, groups: [{ title: "", books: v.books }] }));
    }
    return list.length ? [{ key: "size", title: "מהגדול לקטן", groups: [{ title: "", books: list }] }] : [];
  }, [list, sort]);

  // הספרים זזים למקומם החדש במיון
  const rects = useRef<Map<string, DOMRect> | null>(null), wrap = useRef<HTMLDivElement>(null);
  const resort = (s: Sort) => { const m = new Map<string, DOMRect>(); wrap.current?.querySelectorAll<HTMLElement>("[data-bk]").forEach((e) => { const r = e.getBoundingClientRect(); if (r.bottom > -200 && r.top < innerHeight + 200) m.set(e.dataset.bk!, r); }); rects.current = m; setSort(s); };
  useLayoutEffect(() => {
    const m = rects.current; rects.current = null;
    if (!m || !motionOk()) return;
    let n = 0;
    wrap.current?.querySelectorAll<HTMLElement>("[data-bk]").forEach((e) => {
      const r = e.getBoundingClientRect(); if (r.top > innerHeight + 100 || r.bottom < -100 || n++ > 70) return;
      const o = m.get(e.dataset.bk!), dx = o ? o.left - r.left : 0, dy = o ? o.top - r.top : 60;
      e.animate([{ transform: `translate(${dx}px,${dy}px)`, opacity: o ? 1 : 0 }, { transform: "none", opacity: 1 }], { duration: 620, easing: "cubic-bezier(.2,.8,.2,1)" });
    });
  }, [sort]);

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
      <div className="mt-6 scroll-mt-14">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="lib-q" className="sr-only">
            חיפוש ספר
          </label>
          <input
            id="lib-q"
            value={q}
            onChange={(e) => setQ(e.target.value.slice(0, 40))}
            placeholder="חיפוש ספר: ברכות, ישעיה, הלכות שבת…"
            className="min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4 py-2.5 font-serif text-lg outline-none focus:border-accent"
          />
          <button
            type="button"
            onClick={randomBook}
            className="press rounded-2xl border border-line px-4 py-2.5 hover:border-accent"
          >
            ספר אקראי
          </button>
          <Link href="/library/covers" className="press rounded-2xl border border-line px-4 py-2.5 hover:border-accent">קיר הכריכות</Link>
        </div>
        <nav aria-label="דרכים אחרות לראות את הספרייה" className="mt-4 flex flex-wrap gap-x-6 text-lg">{[["/library/room", "חדר הספרייה"], ["/library/time", "ציר הזמן"], ["/library/sizes", "עובי הספרים"], ["/library/stars", "מפת הכוכבים"]].map(([h, t]) => <Link key={h} href={h} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{t}</Link>)}</nav>
        {!q && !corpus && !band && <><ReadingNow /><MyShelves /></>}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-muted" aria-live="polite">{countOf(list.length, "ספרים")}</p>
          <div className="flex flex-wrap gap-2 text-sm">
            <label className="flex items-center gap-2">
              <span className="text-muted">זמן קריאה</span>
              <select value={band} data-band onChange={(e) => setBand(e.target.value as Band | "")} className="min-h-9 rounded-lg border border-line bg-surface px-2"><option value="">הכול</option>{TIME_BANDS.map((t) => <option key={t[0]} value={t[0]}>{t[1]}</option>)}</select>
            </label>
            <button type="button" aria-pressed={coll} data-collection onClick={() => setColl(!coll)} className={`press min-h-9 rounded-lg border px-3 ${coll ? "border-accent bg-accent-soft font-bold" : "border-line"}`}>מה סיימתי</button>
            <label className="flex items-center gap-2">
              <span className="text-muted">סדר</span>
              <select value={sort} onChange={(e) => resort(e.target.value as Sort)} className="min-h-9 rounded-lg border border-line bg-surface px-2">
                {SORTS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
              </select>
            </label>
            <div role="group" aria-label="תצוגה" className="flex gap-1" data-library-view={view}>
              {([["grid", "כריכות"], ["big", "גדולות"], ["list", "רשימה"]] as const).map(([v, label]) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => viewStore.set(v)} className={`press min-h-9 rounded-lg border px-3 ${view === v ? "border-accent bg-accent-soft font-bold" : "border-line"}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div ref={barRef} className="sticky top-14 z-20 -mx-4 mt-3 flex gap-1.5 overflow-x-auto border-b border-line bg-bg px-4 py-3" role="group" aria-label="סינון לפי תחום">
          {[null, ...CORPORA].map((c) => (
            <button
              key={c ?? "all"}
              type="button"
              aria-pressed={corpus === c}
              onClick={() => {
                setCorpus(c);
                // אחרי גלילה למטה: חזרה לתחילת הרשימה החדשה
                const top = barRef.current?.parentElement?.getBoundingClientRect().top ?? 0;
                if (top < 0) barRef.current?.parentElement?.scrollIntoView({ block: "start" });
              }}
              className={`press min-h-10 shrink-0 rounded-lg border px-3.5 ${corpus === c ? "border-accent bg-accent-soft font-bold" : "border-line"}`}
            >
              {c ? CORPUS_LABELS[c] : "הכול"}
            </button>
          ))}
        </div>

        {!q && !corpus && (favBooks.length > 0 || recentList.length > 0) && (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {favBooks.length > 0 && (
              <section aria-labelledby="lib-fav">
                <h2 id="lib-fav" className="font-serif text-2xl font-bold">
                  המועדפים שלי
                </h2>
                <ul className="mt-4 grid grid-cols-3 gap-x-4 gap-y-6 lg:grid-cols-4">
                  {favBooks.map((b) => (
                    <BookChip key={b.en} b={b} fav />
                  ))}
                </ul>
              </section>
            )}
            {recentList.length > 0 && (
              <section aria-labelledby="lib-recent">
                <h2 id="lib-recent" className="font-serif text-2xl font-bold">
                  ספרים אחרונים
                </h2>
                <ul className="mt-4 grid grid-cols-3 gap-x-4 gap-y-6 lg:grid-cols-4">
                  {recentList.map((b) => (
                    <BookChip key={b.en} b={b} fav={favs.includes(b.en)} />
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        {sort === "alpha" && shelves.length > 1 && (
          <nav aria-label="אותיות" className="mt-4 flex flex-wrap gap-1.5" data-group-nav>
            {shelves.map((s) => (
              <a key={s.key} href={`#shelf-${s.key}`} className="press shrink-0 rounded-lg border border-line px-3 py-1.5 text-sm hover:border-accent hover:text-accent">
                {s.title}
              </a>
            ))}
          </nav>
        )}

        <div ref={wrap} className={`mt-4 space-y-14 ${coll ? "lib-coll" : ""}`} onKeyDown={onBooksKey}>
          {shelves.map((s) => (
            <section key={s.key} id={`shelf-${s.key}`} aria-labelledby={`shelf-h-${s.key}`} className="scroll-mt-32">
              <header className="flex flex-wrap items-baseline gap-x-4 gap-y-1 pt-4">
                <h2 id={`shelf-h-${s.key}`} className="font-serif text-4xl font-bold">{s.title}</h2>
                <span className="text-muted">{countOf(s.groups.reduce((n, g) => n + g.books.length, 0), "ספרים")}</span>
                {s.corpus && <p className="basis-full text-lg text-muted">{CORPUS_ABOUT[s.corpus]}</p>}
              </header>
              {s.groups.map((g) => (
                <Suspense key={g.title} fallback={null}><div className="lib-grp mt-6">
                  {g.title && s.groups.length > 1 && <h3 className="mb-4 font-serif text-xl font-bold text-gold">{g.title}</h3>}
                  <ul className={view === "list" ? "grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3" : view === "big" ? BIG_GRID : BOOK_GRID}>
                    {g.books.map((b) => (
                      <BookChip key={b.en} b={b} fav={favs.includes(b.en)} list={view === "list"} />
                    ))}
                  </ul>
                </div></Suspense>
              ))}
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
        {peeked && <Peek b={peeked} onClose={() => setPeek(null)} />}
      </div>
    </ChipData.Provider>
  );
}
