import { countOf } from "@/lib/count";
import OfflineBookButton from "@/components/pwa/OfflineBookButton";
import type { Metadata } from "next";
import Link from "next/link";
import PosterButton from "@/components/ui/PosterButton";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageScene, { BOOK_SCENE } from "@/components/ui/PageScene";
import JsonLd from "@/components/ui/JsonLd";
import { coverColor, smallCover } from "@/lib/covers";
import { ogImage } from "@/lib/og";
import { siteUrl } from "@/lib/site";
import CoverZoom from "@/components/ui/CoverZoom";
import Book3D from "@/components/motion/Book3D";
import TurnBook from "@/components/motion/TurnBook";
import VisitedMark from "@/components/sifrei/VisitedMark";
import BookProgress from "@/components/sifrei/BookProgress";
import PdfButtons from "@/components/sifrei/PdfButtons";
import Dedication from "@/components/sifrei/Dedication";
import ByTabs from "@/components/sifrei/ByTabs";
import { chapterList, getBook, getIndex, hebNum, isTorah, torahChapter } from "@/lib/sifrei";
import { getEssays, unitEssays } from "@/lib/sifrei-enrich";
import OPENINGS from "@/data/book-openings.json";

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = getBook((await params).code);
  if (!b) return { title: "ספר לא נמצא" };
  return { openGraph: { title: `ספר ${b.he}`, images: [ogImage(`cov-${b.code}`)] }, title: `ספר ${b.he}`, description: `ספר ${b.he}: ${isTorah(b) ? `${b.parashot.length} פרשות` : `${b.chapters.length} פרקים`} עם פתיחה, מאמרים והמסר לכל יחידה.` };
}

export default async function SifrBookPage({ params }: Props) {
  const b = getBook((await params).code);
  if (!b) notFound();
  const flat = getIndex()?.sections.flatMap((s) => s.books) ?? [];
  const at = flat.findIndex((x) => x.code === b.code);
  const [meta, before, after] = [flat[at], flat[at - 1], flat[at + 1]];
  const torah = isTorah(b), scene = BOOK_SCENE[b.en.replace(/_/g, " ")];
  const essays = getEssays().essays.filter((e) => e.c === b.code);
  const units = torah ? b.parashot.map((p) => p.id) : b.chapters.map((c) => String(c.ch));
  const { themes } = getEssays();
  // שורת פרק: בנ״ך מן הספר, ובתורה מן הפרשות שהפרק נמצא בהן
  const rows = torah ? chapterList(b).map((ch) => { const p = torahChapter(b, ch); return { ch, opening: p[0].it.opening, of: p.map((x) => x.p.he).join(" ו"), es: unitEssays(b.code, String(ch)) }; }) : b.chapters.map((c) => ({ ch: c.ch, opening: c.opening, of: "", es: essays.filter((e) => e.u === String(c.ch)) }));
  const top = Object.entries(themes).map(([id, he]) => ({ id, he, n: essays.filter((e) => e.th === id).length })).filter((t) => t.n > 1).sort((a, c) => c.n - a.n).slice(0, 6);
  const verse = (OPENINGS as Record<string, string[]>)[b.code]?.[0];
  return (
    <main data-chumash={torah ? b.code : undefined} className="mx-auto max-w-6xl px-4 py-8">
      {scene && <PageScene name={scene} />}
      <Breadcrumbs items={[{ href: "/sifrei", label: "ספרי הקודש" }, { label: b.he }]} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Book", name: `ספר ${b.he}`, inLanguage: "he", url: `${siteUrl()}/sifrei/${b.code}`, ...(b.cover ? { image: `${siteUrl()}${b.cover}` } : {}) }} />
      <header className="book-hero mt-6 grid items-center gap-12 md:grid-cols-[auto_1fr]">
        {b.cover && !scene && <div aria-hidden className="book-haze no-print" style={{ backgroundImage: `url(${smallCover(b.cover)})` }} />}
        {b.cover && <div className="justify-self-center"><CoverZoom src={b.cover} he={`ספר ${b.he}`}><Book3D src={b.cover} alt="" title={b.he} words={meta?.words} back={verse} color={coverColor(b.code)} /></CoverZoom><TurnBook /></div>}
        <div className="min-w-0">
          <h1 className="font-serif text-7xl font-bold sm:text-8xl">{b.he}</h1>
          {verse && <p className="mt-6 max-w-2xl font-serif text-2xl leading-relaxed sm:text-4xl sm:leading-relaxed">{verse}</p>}
          <p className="mt-4 text-muted">
            {torah ? `${b.parashot.length} פרשות, ${rows.length} פרקים` : b.chapters.length === 1 ? "פרק אחד" : `${b.chapters.length} פרקים`}, {countOf(essays.length, "מאמרים")}, כ-{Math.max(1, Math.round((meta?.words ?? 0) / 200 / 60))} שעות קריאה
          </p>
          <BookProgress code={b.code} units={units} />
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/sifrei/${b.code}/${units[0]}`} className="press rounded-lg bg-accent px-6 py-3 font-semibold text-bg">לקריאה מהתחלה</Link>
            <Link href={`/book/${b.en}`} className="press rounded-lg border border-line bg-surface px-6 py-3 font-semibold hover:border-accent">הטקסט והמפרשים</Link>
            <Link href={`/sifrei/msarim?book=${b.code}`} className="press rounded-lg border border-line bg-surface px-6 py-3 font-semibold hover:border-accent">המסרים של הספר</Link>
            {b.cover && <PosterButton src={b.cover} />}
          </div>
          <PdfButtons code={b.code} he={b.he} />
          <p className="mt-4"><OfflineBookButton en={b.en} bookHe={`ספר ${b.he}`} pages={units.map((u, i): [string, string] => [`/sifrei/${b.code}/${u}`, `${b.he}, ${torah ? b.parashot[i].he : `פרק ${hebNum(Number(u))}`}`])} /></p>
        </div>
      </header>
      {top.length > 0 && (
        <section className="mt-14" aria-labelledby="b-th">
          <h2 id="b-th" className="text-sm font-semibold text-muted">הנושאים הבולטים בספר</h2>
          <ul className="mt-2 flex flex-wrap gap-x-8 gap-y-1">
            {top.map((t) => <li key={t.id}><Link href={`/sifrei/essays?theme=${t.id}&book=${b.code}`} className="inline-block py-1.5 font-serif text-xl font-bold hover:text-accent">{t.he} <span className="text-sm font-normal text-muted">{t.n}</span></Link></li>)}
          </ul>
        </section>
      )}
      {torah ? (
        <ByTabs parasha={<ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 md:grid-cols-4">
          {b.parashot.map((p) => (
            <li key={p.id}>
              <Link href={`/sifrei/${b.code}/${p.id}`} className="cov cov-p group block">
                {p.cover && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={smallCover(p.cover)} srcSet={`${smallCover(p.cover)} 320w, ${p.cover} 720w`} sizes="(min-width: 768px) 260px, 45vw" alt="" width={720} height={1080} loading="lazy" />
                )}
                <span className="mt-3 block font-serif text-2xl font-bold group-hover:text-accent">{p.he} <VisitedMark code={b.code} unit={p.id} /></span>
                <span className="text-sm text-muted">מפרק {hebNum(p.from[0])}, {countOf(essays.filter((e) => e.u === p.id).length, "מאמרים")}</span>
              </Link>
            </li>
          ))}
        </ul>} chapters={<ChapterRows code={b.code} rows={rows} />} />
      ) : <div className="mt-12"><ChapterRows code={b.code} rows={rows} /></div>}
      <Dedication />
      <nav aria-label="ספרים סמוכים" className="mt-10 flex justify-between gap-4 font-serif text-xl font-bold">
        {before ? <Link href={`/sifrei/${before.code}`} className="flex items-center gap-4 py-2 hover:text-accent"><NearCover code={before.code} />→ {before.he}</Link> : <span />}
        {after ? <Link href={`/sifrei/${after.code}`} className="flex items-center gap-4 py-2 hover:text-accent">{after.he} ←<NearCover code={after.code} /></Link> : <span />}
      </nav>
    </main>
  );
}

/** פרקי הספר, כל פרק בשורה עם פתיחתו ומאמריו */
function ChapterRows({ code, rows }: { code: string; rows: { ch: number; opening: string; of: string; es: { t: string }[] }[] }) {
  return (
    <ol className="border-t border-line" data-chapter-rows>
      {rows.map((c) => (
        <li key={c.ch} className="cv-auto border-b border-line">
          <Link href={`/sifrei/${code}/${c.ch}`} prefetch={false} className="group grid grid-cols-[3.5rem_1fr_auto] items-baseline gap-4 py-5">
            <span className="font-serif text-4xl font-bold text-accent">{hebNum(c.ch).replace("׳", "")}</span>
            <span className="min-w-0">
              <span className="block font-serif text-xl font-bold group-hover:text-accent">{c.opening || `פרק ${hebNum(c.ch)}`}</span>
              <span className="mt-1 line-clamp-2 block leading-relaxed text-muted">{c.es.slice(0, 4).map((e) => e.t.replace(/\s*[–—-]\s.*$/, "")).join(" · ")}</span>
              {c.of && <span className="mt-1 block text-sm text-muted">פרשת {c.of}</span>}
            </span>
            <span className="text-sm text-muted"><VisitedMark code={code} unit={String(c.ch)} /> {countOf(c.es.length, "מאמרים")}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

/** הכריכה הקטנה של הספר הקודם או הבא */
function NearCover({ code }: { code: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/covers/book-${code}-s.webp`} alt="" width={56} height={79} loading="lazy" className="rounded-sm shadow-lg" />;
}
