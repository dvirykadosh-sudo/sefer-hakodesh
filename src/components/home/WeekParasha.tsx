import Link from "next/link";
import { smallCover } from "@/lib/covers";
import { studyHref } from "@/lib/refs";
import { bookMeta, unitEssays } from "@/lib/sifrei-enrich";
import { chapterScene } from "@/components/study/ChapterOpen";
import { PARASHOT } from "@/data/parashot";
import { findBook } from "@/lib/catalog";
import { weekParasha } from "@/lib/week-parasha";

/** פרשת השבוע בדף הבית: הכריכה, שלושה מאמרים, וקישור לפסוקים */
export default async function WeekParasha() {
  const w = await weekParasha();
  if (!w?.p.cover) return null;
  const essays = unitEssays(w.code, w.p.id).filter((e) => e.w > 250).slice(0, 3);
  const base = `/sifrei/${w.code}/${w.p.id}`;
  const n = PARASHOT.findIndex((x) => x.he === w.p.he), scene = n >= 0 ? chapterScene(findBook(PARASHOT[n].book) ?? undefined, PARASHOT[n].start[0]) : undefined;
  const en = bookMeta(w.code)?.en;
  return (
    <section aria-labelledby="home-week" className="week-bg" data-home="week" data-home-parasha>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {scene && <img className="wb" src={`/scenes/${scene}.webp`} alt="" loading="lazy" />}
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:grid-cols-[auto_1fr] sm:gap-16 sm:py-24">
        <Link href="/week" className="cov cov-p mx-auto block w-56 sm:w-72" aria-label={`פרשת ${w.p.he}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={w.p.cover} srcSet={`${smallCover(w.p.cover)} 320w, ${w.p.cover} 720w`} sizes="288px" alt="" width={720} height={1080} loading="lazy" />
        </Link>
        <div>
          <p className="text-muted">פרשת השבוע, בספר {w.he}</p>
          <h2 id="home-week" className="mt-2 font-serif text-5xl font-bold sm:text-7xl">{w.p.he}</h2>
          <ul className="mt-6 max-w-xl">
            {essays.map((e) => (
              <li key={e.i} className="border-b border-line"><Link href={`${base}#b${e.i}`} className="block py-3 font-serif text-xl font-bold hover:text-accent">{e.t}</Link></li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/week" className="press rounded-lg bg-accent px-6 py-3 font-semibold text-bg">עליות, הפטרה ושיחה לשולחן</Link>
            <Link href={base} className="press rounded-lg border border-line bg-surface px-6 py-3 font-semibold hover:border-accent">לכל המאמרים</Link>
            {en && <Link href={studyHref(`${en}.${w.p.from[0]}.${w.p.from[1]}`)} className="press rounded-lg border border-line bg-surface px-6 py-3 font-semibold hover:border-accent">הפסוקים והמפרשים</Link>}
          </div>
        </div>
      </div>
    </section>
  );
}
