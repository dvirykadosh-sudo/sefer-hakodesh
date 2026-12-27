import { countOf } from "@/lib/count";
import type { Metadata } from "next";
import CoverZoom from "@/components/ui/CoverZoom";
import { essaySummary } from "@/lib/essay-summary";
import ChumashCorner from "@/components/sifrei/ChumashCorner";
import PageScene, { BOOK_SCENE, PARASHA_SCENE } from "@/components/ui/PageScene";
import { smallCover } from "@/lib/covers";
import { ogImage } from "@/lib/og";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Aliyot from "@/components/sifrei/Aliyot";
import { aliyotOf } from "@/lib/aliyot";
import RichText from "@/components/sifrei/RichText";
import UnitReader, { type TocItem } from "@/components/sifrei/UnitReader";
import ArtSign, { PaceTime } from "@/components/sifrei/ArtSign";
import { THEME_SCENE } from "@/data/scenes-list";
import FileButtons from "@/components/ui/FileButtons";
import Dedication from "@/components/sifrei/Dedication";
import { chapterList, getBook, getPdfs, hebNum, isTorah, torahChapter, unitList } from "@/lib/sifrei";
import { essayHref, getEssays, getVerseMap, mefarshimOf, questionsOf, related, unitEssays, unitTitle, bookMeta } from "@/lib/sifrei-enrich";
import { countWords, readingMinutes } from "@/lib/extras";
import { studyHref } from "@/lib/refs";

type Props = { params: Promise<{ code: string; unit: string }> };

function resolve(code: string, unit: string) {
  const b = getBook(code);
  if (!b) return null;
  // בתורה אפשר לקרוא לפי פרשה (noach) או לפי פרק (6)
  const byCh = isTorah(b) && /^\d+$/.test(unit);
  const list = byCh ? chapterList(b).map((c) => ({ id: String(c), title: `פרק ${hebNum(c)}` })) : unitList(b);
  const i = list.findIndex((u) => u.id === unit);
  if (i < 0) return null;
  return { b, list, i, parts: byCh ? torahChapter(b, Number(unit)) : null };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code, unit } = await params;
  const r = resolve(code, unit);
  if (!r) return { title: "לא נמצא" };
  const es = unitEssays(code, unit).slice(0, 3).map((e) => e.t).join("; ");
  return { openGraph: { title: `${r.b.he}, ${r.list[r.i].title}`, type: "article", images: [ogImage(`cov-${code}-${unit}`, `cov-${code}`)] }, title: `${r.b.he}, ${r.list[r.i].title}`, description: `${r.list[r.i].title} בספר ${r.b.he}: ${es || "פתיחה, מאמרים והמסר"}.` };
}

const PART = { a: " (תחילתו)", b: " (המשכו)", full: "" } as const;

export default async function SifrUnitPage({ params }: Props) {
  const { code, unit } = await params;
  const r = resolve(code, unit);
  if (!r) notFound();
  const { b, list, i, parts } = r;
  const torah = isTorah(b);
  const [prev, next] = [list[i - 1], list[i + 1]];
  const parasha = torah && !parts ? b.parashot[i] : null;
  const items = parts ? parts.map((x) => x.it) : parasha ? parasha.items : [b.chapters[i]];
  const blocks = items.flatMap((it) => it.blocks);
  const essays = unitEssays(code, unit);
  const words = countWords(blocks.map((x) => x.x));
  const pdf = parasha ? getPdfs().parashot[`${b.code}/${parasha.id}`] : null;
  const verses = getVerseMap(code);
  const questions = questionsOf(blocks);
  const mef = mefarshimOf(code, unit);
  const near = related(code, unit);
  const { themes } = getEssays();
  let start = 0;
  let lastCh = 0;
  const toc: TocItem[] = essays.map((e) => {
    const ch = parasha && e.h !== lastCh ? `פרק ${hebNum(e.h)}` : undefined;
    lastCh = e.h;
    return { i: e.i, t: e.t, w: e.w, ch };
  });
  const cover = parasha?.cover ?? parts?.[0].p.cover ?? b.cover;
  // ציור לנושא, פעם אחת לכל היותר בכל יחידה, ומשפט אחד מן הטקסט שחוצה את העמודה
  const pics: Record<number, string> = {}, pulls: Record<number, string> = {}, used = new Set<string>([(parasha ? PARASHA_SCENE[parasha.id] : BOOK_SCENE[b.en]) ?? ""]);
  essays.slice(1).forEach((e) => { const s = THEME_SCENE[e.th]; if (s && !used.has(s) && used.size < 5) { used.add(s); pics[e.i] = s; } });
  essays.forEach((e, k) => {
    if (k % 3 !== 1) return;
    for (let j = e.i + 2; j < Math.min(blocks.length - 1, (essays[k + 1]?.i ?? blocks.length) - 1); j++) { const s = blocks[j].t === "p" && blocks[j + 1].t === "p" && blocks[j].x.match(/[^.!?]+[.!?]/g)?.map((x) => x.trim()).find((x) => x.length > 38 && x.length < 100 && !/["״«»():]/.test(x)); if (s) { pulls[j] = s; break; } }
  });
  const sums: Record<number, [string, string][]> = {};
  essays.forEach((e, k) => { const s = essaySummary(blocks.slice(e.i + 1, essays[k + 1]?.i ?? blocks.length)); if (s) sums[e.i] = s; });
  return (
    <main data-chumash={torah ? b.code : undefined} className="mx-auto max-w-6xl px-4 py-8">
      {parasha ? PARASHA_SCENE[parasha.id] && <PageScene name={PARASHA_SCENE[parasha.id]} /> : BOOK_SCENE[b.en] && <PageScene name={BOOK_SCENE[b.en]} />}
      <Breadcrumbs items={[{ href: "/sifrei", label: "ספרי הקודש" }, { href: `/sifrei/${b.code}`, label: b.he }, { label: list[i].title }]} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {cover && <img src={cover} alt="" className="ur-print" />}
      {parasha && cover && (
        <div className="sifrei-noprint mx-auto mb-8 mt-2 w-48 sm:w-60" data-parasha-cover>
          <CoverZoom src={cover} he={`פרשת ${parasha.he}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover} srcSet={`${smallCover(cover)} 320w, ${cover} 720w`} sizes="240px" alt="" width={720} height={1080} fetchPriority="high" className="rounded shadow-2xl" />
          </CoverZoom>
        </div>
      )}
      <header className="ur-head">
        <div className="atz" aria-hidden><i /><i /></div>
        <div className="atz-sheet relative"><ChumashCorner code={b.code} />
          <p>{b.he}{!parasha && items[0].opening ? <> · {items[0].opening}</> : null}</p>
          <h1>{list[i].title}</h1>
          <p>{countOf(essays.length, "מאמרים")}, <PaceTime words={words} /></p>
          {torah && <p className="sifrei-noprint ur-by" data-by>{parts ? <>לפי פרשה: {parts.map((x, k) => <Link key={x.p.id} href={`/sifrei/${b.code}/${x.p.id}`}>{k ? "ו" : ""}{x.p.he}</Link>)}</> : <>לפי פרק: {[...new Set(items.map((x) => x.ch))].map((c) => <Link key={c} href={`/sifrei/${b.code}/${c}`} aria-label={`פרק ${hebNum(c)}`}>{hebNum(c)}</Link>)}</>}</p>}
        </div>
        <div className="atz atz-end" aria-hidden><i /><i /></div>
      </header>
      {pdf && <div className="sifrei-noprint mb-6 mt-12 flex flex-wrap justify-center gap-2" data-parasha-files><FileButtons file={pdf} he={`פרשת ${parasha!.he}`} print={false} /></div>}

      <UnitReader pdf={pdf ?? undefined} code={b.code} unit={list[i].id} title={list[i].title} bookHe={b.he} cover={cover} toc={toc} next={next ? { id: next.id, title: next.title } : undefined} msgs={Object.fromEntries(essays.map((e) => [e.i, e.m]))}>
        <article lang="he" dir="rtl">
          {items.map((it, k) => {
            const s = start;
            start += it.blocks.length;
            return (
              <section key={`${it.ch}${it.part}`} aria-label={parts && parts.length > 1 ? `פרשת ${parts[k].p.he}` : `פרק ${hebNum(it.ch)}`}>
                {parts && parts.length > 1 ? <div data-chap className="ur-chap"><h2>פרשת {parts[k].p.he}</h2></div> : !parasha && <h2 className="sr-only">המאמרים</h2>}
                {parasha && (
                  <div data-chap className="ur-chap">
                    <h2>פרק {hebNum(it.ch)}{PART[it.part ?? "full"]}</h2>
                    {it.opening && <p className="ur-open">{it.opening}</p>}
                  </div>
                )}
                <RichText sums={sums} pics={pics} pulls={pulls} blocks={it.blocks} verses={verses} en={b.en} ch={it.ch} start={s} />
                <p className="sifrei-noprint ur-src">
                  <Link href={studyHref(`${b.en}.${it.ch}`)}>פסוקי פרק {hebNum(it.ch)} עם המפרשים</Link>
                </p>
              </section>
            );
          })}
        </article>
      </UnitReader>

      <div className="sifrei-noprint mx-auto mt-16 grid max-w-5xl gap-12 border-t border-line pt-12 md:grid-cols-2">
        {essays.some((e) => e.m) && (
          <section aria-labelledby="u-msg" className="min-w-0 md:col-span-2">
            <h2 id="u-msg" className="font-serif text-3xl font-bold">המסרים של {parasha ? "הפרשה" : "הפרק"}</h2>
            <ol className="ur-msgs art-cards" tabIndex={0} aria-label="כרטיסי המסרים, גוללים לצד">
              {essays.filter((e) => e.m).map((e) => (
                <li key={e.i}><p>{e.m}</p><a href={`#b${e.i}`}>{e.t}</a></li>
              ))}
            </ol>
          </section>
        )}
        {parasha && (
          <section aria-labelledby="u-al">
            <h2 id="u-al" className="mb-4 font-serif text-2xl font-bold">שבע העליות</h2>
            <Aliyot id={`${b.code}/${parasha.id}`} he={parasha.he} en={b.en} list={aliyotOf(b.code, parasha.id)} />
          </section>
        )}
        {questions.length > 1 && (
          <section aria-labelledby="u-q">
            <h2 id="u-q" className="font-serif text-2xl font-bold">שאלות לשולחן ולחברותא</h2>
            <ul className="mt-4 space-y-3">
              {questions.map((q) => <li key={q.x}><a href={`#b${q.i}`} className="leading-relaxed hover:text-accent">{q.x}</a></li>)}
            </ul>
          </section>
        )}
        {mef.length > 0 && (
          <section aria-labelledby="u-m">
            <h2 id="u-m" className="font-serif text-2xl font-bold">המקורות שמובאים כאן</h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-6">
              {mef.slice(0, 14).map((m) => (
                <li key={m.name} className="border-b border-line">
                  <Link href={`/sifrei/mefarshim?name=${encodeURIComponent(m.name)}`} className="flex min-h-11 items-center justify-between gap-2 hover:text-accent"><span>{m.name}</span><span className="text-sm text-muted">{m.n === 1 ? "פעם אחת" : `${m.n} פעמים`}</span></Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {near.length > 0 && (
          <section aria-labelledby="u-n" className="md:col-span-2">
            <h2 id="u-n" className="font-serif text-2xl font-bold">באותו עניין, בספרים אחרים</h2>
            <ul className="mt-4 grid gap-x-10 sm:grid-cols-2">
              {near.map((e) => (
                <li key={`${e.c}${e.u}${e.i}`} className="border-b border-line py-4">
                  <Link href={essayHref(e)} className="art-near group block">
                    {THEME_SCENE[e.th] && <img src={`/scenes/${THEME_SCENE[e.th]}-s.webp`} alt="" width={800} height={450} loading="lazy" />}
                    <span className="text-sm text-muted">{bookMeta(e.c)?.he}, {unitTitle(e.c, e.u)} · {themes[e.th]}</span>
                    <span className="mt-1 block font-serif text-xl font-bold group-hover:text-accent">{e.t}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {pdf && (
          <section aria-labelledby="u-f" className="md:col-span-2" data-parasha-pdf>
            <h2 id="u-f" className="font-serif text-2xl font-bold">הפרשה כקובץ</h2>
            <p className="mt-1 text-muted">כל המאמרים שבדף, עם כריכה ותוכן עניינים.</p>
            <div className="mt-4 flex flex-wrap gap-3"><FileButtons file={pdf} he={`פרשת ${parasha!.he}`} /></div>
          </section>
        )}
      </div>
      <ArtSign />
      <Dedication />
      <nav aria-label="ניווט בין יחידות" className="sifrei-noprint mx-auto mt-10 grid max-w-5xl grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line">
        {prev ? <Link href={`/sifrei/${b.code}/${prev.id}`} rel="prev" className="ur-nav"><small>הקודם</small>{prev.title}</Link> : <span className="ur-nav" />}
        {next ? <Link href={`/sifrei/${b.code}/${next.id}`} rel="next" className="ur-nav text-end"><small>הבא</small>{next.title}</Link> : <Link href={`/sifrei/${b.code}`} className="ur-nav text-end"><small>סוף הספר</small>חזרה לספר {b.he}</Link>}
      </nav>
    </main>
  );
}
