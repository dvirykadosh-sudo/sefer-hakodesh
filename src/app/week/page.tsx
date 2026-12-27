import type { Metadata } from "next";
import Link from "next/link";
import Aliyot from "@/components/sifrei/Aliyot";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import CoverZoom from "@/components/ui/CoverZoom";
import FileButtons from "@/components/ui/FileButtons";
import WeekActions from "@/components/week/WeekActions";
import { aliyotOf } from "@/lib/aliyot";
import { PARASHOT } from "@/data/parashot";
import { countOf } from "@/lib/count";
import PageScene, { PARASHA_SCENE } from "@/components/ui/PageScene";
import { smallCover } from "@/lib/covers";
import { ogImage } from "@/lib/og";
import { studyHref } from "@/lib/refs";
import { getBook, getPdfs } from "@/lib/sifrei";
import { essayHref, questionsOf, unitEssays } from "@/lib/sifrei-enrich";
import { parashaCount } from "@/lib/parasha-count";
import { weekReading } from "@/lib/week-parasha";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const w = (await weekReading()).list[0];
  const title = w ? `פרשת השבוע: ${w.p.he}` : "פרשת השבוע";
  const description = "פרשת השבוע במקום אחד: שבע העליות, ההפטרה, מאמרים, שאלות לשולחן שבת ודף להדפסה.";
  return { title, description, openGraph: { title, description, images: [ogImage(w ? `cov-${w.code}-${w.p.id}` : "sifrei", "sifrei")] }, alternates: { types: { "application/rss+xml": "/week/feed.xml" } } };
}

const H2 = "font-serif text-3xl font-bold";

export default async function WeekPage() {
  const { list, haftarah } = await weekReading();
  if (!list.length)
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <Breadcrumbs items={[{ href: "/sifrei", label: "ספרי הקודש" }, { label: "השבוע" }]} />
        <h1 className="mt-6 font-serif text-5xl font-bold">השבוע</h1>
        <p className="mt-4 text-lg leading-relaxed">לא מצאנו כרגע את פרשת השבוע. ייתכן שבשבת הקרובה קוראים את קריאת החג, או שאין חיבור ללוח של Sefaria.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/sifrei/gn" className="press rounded-lg bg-accent px-6 py-3 font-semibold text-bg">בחירת פרשה לפי ספר</Link>
          <Link href="/calendar" className="press rounded-lg border border-line bg-surface px-6 py-3 font-semibold hover:border-accent">לוח השנה והזמנים</Link>
        </div>
      </main>
    );

  const units = list.map((w) => {
    const essays = unitEssays(w.code, w.p.id);
    const blocks = getBook(w.code)?.parashot.find((p) => p.id === w.p.id)?.items.flatMap((i) => i.blocks) ?? [];
    const byLength = [...essays].filter((e) => e.m).sort((a, b) => b.w - a.w);
    // בפרשות שיש בהן מעט שאלות כתובות, הרשימה מושלמת במסרים מתוך מאמרים אחרים
    const asked = questionsOf(blocks).slice(0, 6);
    const questions = [...asked, ...byLength.slice(6).map((e) => ({ x: e.m, i: e.i }))].slice(0, Math.max(6, asked.length));
    return { ...w, essays, top: byLength.slice(0, 6), questions, base: `/sifrei/${w.code}/${w.p.id}` };
  });
  const names = units.map((u) => u.p.he).join(" ו");

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      {PARASHA_SCENE[units[0].p.id] && <PageScene name={PARASHA_SCENE[units[0].p.id]} />}
      <div className="no-print"><Breadcrumbs items={[{ href: "/sifrei", label: "ספרי הקודש" }, { label: "השבוע" }]} /></div>
      {units.map((u, k) => (
        <article key={u.base} className="no-print" data-week={u.p.id}>
          <header className="mt-8 grid items-center gap-8 sm:grid-cols-[auto_1fr] sm:gap-14">
            {u.p.cover && (
              <div className="mx-auto w-56 sm:w-72">
                <CoverZoom src={u.p.cover} he={`פרשת ${u.p.he}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={u.p.cover} srcSet={`${smallCover(u.p.cover)} 320w, ${u.p.cover} 720w`} sizes="288px" alt="" width={720} height={1080} fetchPriority="high" className="rounded shadow-2xl" />
                </CoverZoom>
              </div>
            )}
            <div>
              <p className="text-lg text-muted">פרשת השבוע, בספר {u.he}</p>
              {k === 0 ? <h1 className="mt-2 font-serif text-6xl font-bold sm:text-7xl">{u.p.he}</h1> : <h2 className="mt-2 font-serif text-6xl font-bold sm:text-7xl">{u.p.he}</h2>}
              {haftarah && k === 0 && (
                <p className="mt-5 text-lg" data-haftarah>
                  הפטרה{haftarah.sephardi ? " למנהג הספרדים" : ""}:{" "}
                  {haftarah.studyRef ? <Link href={studyHref(haftarah.studyRef)} className="font-semibold text-accent underline underline-offset-4">{haftarah.he}</Link> : <b>{haftarah.he}</b>}
                </p>
              )}
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={u.base} className="press inline-flex min-h-12 items-center rounded-lg bg-accent px-6 font-semibold text-bg">לכל המאמרים</Link>
                <Link href={studyHref(`${u.en}.${u.p.from[0]}.${u.p.from[1]}`)} className="press inline-flex min-h-12 items-center rounded-lg border border-line bg-surface px-5 font-semibold hover:border-accent">הפסוקים והמפרשים</Link>
                {PARASHOT.some((x) => x.he === u.p.he) && <Link href={`/parasha/${PARASHOT.findIndex((x) => x.he === u.p.he) + 1}`} className="press inline-flex min-h-12 items-center rounded-lg border border-line bg-surface px-5 font-semibold hover:border-accent" data-week-pack>שאלות רש״י, ילדים ומערך שיעור</Link>}
                <Link href={`/alon?p=${u.p.id}`} className="press inline-flex min-h-12 items-center rounded-lg border border-line bg-surface px-5 font-semibold hover:border-accent" data-week-alon>עלון להדפסה לפי גיל</Link>
                {u.p.cover && <WeekActions cover={u.p.cover} he={u.p.he} id={u.p.id} />}
              </div>
              {getPdfs().parashot[`${u.code}/${u.p.id}`] && <div className="mt-6" data-week-files><p className="font-semibold">הפרשה כקובץ, עם כריכה ותוכן עניינים</p><div className="mt-2 flex flex-wrap gap-3"><FileButtons file={getPdfs().parashot[`${u.code}/${u.p.id}`]} he={`פרשת ${u.p.he}`} /></div></div>}
              <p className="mt-5"><Link href="/calendar" className="text-accent underline underline-offset-4">זמני כניסת השבת ויציאתה</Link></p>
            </div>
          </header>

          {(() => { const c = parashaCount(u.p.he); return c && <dl className="pc" data-parasha-count><div><dd>{c.verses}</dd><dt>פסוקים</dt></div><div><dd>{c.words.toLocaleString("he-IL")}</dd><dt>מילים</dt></div><div><dd>{c.long.n}</dd><dt>מילים בפסוק הארוך, <Link href={studyHref(c.long.ref)}>{c.long.he}</Link></dt></div><div><dd>{c.short.n}</dd><dt>מילים בפסוק הקצר, <Link href={studyHref(c.short.ref)}>{c.short.he}</Link></dt></div></dl>; })()}
          <div className="mt-16 grid gap-14 lg:grid-cols-2">
            <section aria-labelledby={`w-al-${k}`}>
              <h2 id={`w-al-${k}`} className={`${H2} mb-4`}>שבע העליות</h2>
              <Aliyot id={`${u.code}/${u.p.id}`} he={u.p.he} en={u.en} list={aliyotOf(u.code, u.p.id)} />
            </section>
            {u.questions.length > 0 && (
              <section aria-labelledby={`w-q-${k}`}>
                <h2 id={`w-q-${k}`} className={H2}>לשיחה בשולחן שבת</h2>
                <ul className="mt-4">
                  {u.questions.map((q) => <li key={q.x} className="border-b border-line"><Link href={`${u.base}#b${q.i}`} className="block py-3 text-lg leading-relaxed hover:text-accent">{q.x}</Link></li>)}
                </ul>
              </section>
            )}
          </div>

          <section aria-labelledby={`w-e-${k}`} className="mt-16">
            <h2 id={`w-e-${k}`} className={H2}>מאמרים על הפרשה</h2>
            <p className="mt-1 text-muted">{countOf(u.essays.length, "מאמרים")} בסך הכול. אלה הארוכים שבהם.</p>
            <ul className="mt-4 grid gap-x-12 md:grid-cols-2">
              {u.top.map((e) => (
                <li key={e.i} className="border-b border-line"><Link href={essayHref(e)} className="group block py-5"><b className="font-serif text-xl group-hover:text-accent">{e.t}</b><span className="mt-1 block leading-relaxed text-muted">{e.m}</span></Link></li>
              ))}
            </ul>
          </section>
        </article>
      ))}

      {/* דף אחד לשולחן שבת: מופיע רק בהדפסה */}
      <section className="wk-print" aria-hidden="true">
        <div className="wk-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {units[0].p.cover && <img src={units[0].p.cover} alt="" />}
          <div>
            <h2>פרשת {names}</h2>
            {haftarah && <p>הפטרה{haftarah.sephardi ? " למנהג הספרדים" : ""}: {haftarah.he}</p>}
          </div>
        </div>
        <h3>מסרים מן הפרשה</h3>
        <ul>{units.flatMap((u) => u.top.slice(0, units.length > 1 ? 2 : 3)).map((e) => <li key={e.c + e.u + e.i}><b>{e.t}.</b> {e.m}</li>)}</ul>
        <h3>לשיחה סביב השולחן</h3>
        <ol>{units.flatMap((u) => u.questions.slice(0, units.length > 1 ? 3 : 5)).map((q) => <li key={q.x}>{q.x}</li>)}</ol>
        <p className="wk-foot">ספר הקודש. שבת שלום!</p>
      </section>
    </main>
  );
}
