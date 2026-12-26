import WeekParasha from "@/components/home/WeekParasha";
import Link from "next/link";
import { Suspense } from "react";
import DafYomiCard, { DafYomiSkeleton } from "@/components/DafYomiCard";
import AskForm from "@/components/ask/AskForm";
import ContinueCard from "@/components/ContinueCard";
import LibraryShelves from "@/components/LibraryShelves";
import ContinueReading from "@/components/sifrei/ContinueReading";
import HalachaYomitCard from "@/components/home/HalachaYomitCard";
import { prisma } from "@/lib/db";
import { heRefFromUrl, studyHref } from "@/lib/refs";
import DiceLink from "@/components/home/DiceLink";
import HomeGreeting from "@/components/HomeGreeting";
import HolidayBanner from "@/components/HolidayBanner";
import { BOOKS } from "@/lib/catalog";
import { itemOfDay } from "@/lib/extras";
import { getAllDisputes, getFeaturedDisputeId } from "@/lib/disputes-server";
import { getIndex } from "@/lib/sifrei";
import { getEssays } from "@/lib/sifrei-enrich";
import { todayIso } from "@/lib/halacha-days";
import { storyOfDay } from "@/lib/stories";
import { getSiddur } from "@/lib/siddur";
import PrayerNow from "@/components/home/PrayerNow";
import SkyScene from "@/components/sky/SkyScene";
import HomeBook, { type HomeBookItem } from "@/components/book3d/HomeBook";
import { PersonalOpen } from "@/components/progress/MePlus";
import { EMBLEMS } from "@/lib/emblems";
import HomeLayout from "@/components/home/HomeLayout";
import FlipNumber from "@/components/ui/FlipNumber";
import HomeDesk from "@/components/home/HomeDesk";
import SeasonBand from "@/components/home/SeasonBand";
import TodayStrip from "@/components/home/TodayStrip";
import VERSES from "@/data/cover-verses.json";
import OPENINGS from "@/data/book-openings.json";

export const dynamic = "force-dynamic";

async function getDisputeStats() {
  try {
    const [count, refs, commentators] = await Promise.all([
      prisma.dispute.count(),
      prisma.dispute.groupBy({ by: ["ref"], _count: { _all: true }, orderBy: { ref: "asc" } }),
      prisma.commentator.count(),
    ]);
    return { count, commentators, refs: refs.map((r) => ({ ref: r.ref, n: r._count._all })) };
  } catch {
    return { count: 0, commentators: 0, refs: [] };
  }
}

/** למה באים לאתר: הקישור הראשון של כל מבקר, לפני הגלילה */
const TITLE = [..."ספר הקודש"];
const DOORS: [string, string][] = [
  ["להתפלל", "/siddur"],
  ["דבר תורה לשבת", "/dvar"],
  ["סיפור לילדים", "/kids"],
  ["להכין שיעור", "/teach"],
  ["הפרשה והמפרשים", "/week"],
  ["אני רק מתחיל", "/start"],
];

export default async function HomePage() {
  const [stats, all, featuredId] = await Promise.all([getDisputeStats(), getAllDisputes(), getFeaturedDisputeId()]);
  const today = all.find((d) => d.id === featuredId) ?? itemOfDay(all);
  const sections = getIndex()?.sections ?? [];
  const byBook = new Map<string, { t: string; href: string }[]>();
  for (const e of getEssays().essays) {
    if (e.w < 250 || e.t.length > 46) continue;
    const l = byBook.get(e.c) ?? [];
    if (l.length < 3 && !l.some((x) => x.href.startsWith(`/sifrei/${e.c}/${e.u}#`))) l.push({ t: e.t, href: `/sifrei/${e.c}/${e.u}#b${e.i}` });
    byBook.set(e.c, l);
  }
  const tanakh: HomeBookItem[] = sections.flatMap((s) => s.books).map((b) => ({
    code: b.code,
    he: b.he,
    cover: b.cover,
    verses: (OPENINGS as Record<string, string[]>)[b.code] ?? [],
    units: b.parashot ? `${b.parashot.length} פרשות` : b.count === 1 ? "פרק אחד" : `${b.count} פרקים`,
    hours: Math.max(1, Math.round(b.words / 200 / 60)),
    essays: (byBook.get(b.code) ?? []).slice(0, 3),
    first: `/sifrei/${b.code}/${b.parashot?.[0]?.id ?? 1}`,
  }));
  const verse = itemOfDay(tanakh.filter((b) => b.code in VERSES));
  const names = Object.fromEntries(getSiddur().groups.map((g) => [g.id, g.he]));
  const story = storyOfDay(todayIso());
  const parts = sections.map((s, i) => ({ he: s.he, at: sections.slice(0, i).reduce((n, x) => n + x.books.length, 0) }));
  return (
    <main>
      <div className="relative">
      <SkyScene />
      <div className="relative z-[1] mx-auto max-w-5xl px-4 pt-2"><TodayStrip names={names} /></div>
      <section className="relative z-[1] has-[[data-ask-menu]]:z-[3] mx-auto max-w-3xl px-4 pb-80 pt-6 text-center sm:pb-[max(18rem,34vw)] sm:pt-8">
        <HomeGreeting />
        <h1 className="gilt-title relative mx-auto mt-3 w-fit font-serif text-[clamp(3.5rem,14vw,8.5rem)] font-bold leading-none" aria-label="ספר הקודש">
          <svg className="quill" viewBox="0 0 40 80" aria-hidden><path d="M33 3C15 14 8 34 9 60l-4 17 6-14C27 56 36 34 33 3Z" fill="currentColor" /><path d="M31 8C20 25 13 43 9 62" stroke="#0004" fill="none" /></svg>
          {TITLE.map((c, i) => <span key={i} aria-hidden style={{ animationDelay: `${i * 90}ms` }}>{c === " " ? "\u00a0" : c}</span>)}
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
          תנ״ך, משנה, תלמוד, מדרש והלכה עם המפרשים, ומפת מחלוקות שמראה מי אומר מה.
        </p>
        <div className="ask-wide mx-auto mt-10 text-start">
          <AskForm jump />
        </div>
        <nav aria-label="מה תרצו לעשות?" className="mt-9" data-doors>
          <ul className="mx-auto grid max-w-2xl grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-6">
            {DOORS.map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="gate">
                  <span className="gate-arch" aria-hidden>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/scenes/door-${href.slice(1)}.webp`} alt="" width={300} height={400} />
                    <i /><i />
                  </span>
                  <span className="gate-name">{label}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm"><DiceLink /></p>
        </nav>
        <HolidayBanner />
      </section>
      </div>

      {tanakh.length > 0 && (
        <section data-home="book" aria-labelledby="home-sifrei" className="home-book relative z-[2] mx-auto max-w-7xl overflow-x-clip px-4 pb-20 sm:px-8 sm:pb-28">
          <div className="-mt-40 sm:-mt-56">
            <HomeBook items={tanakh} sections={parts} />
          </div>
          <div className="mx-auto mt-14 max-w-2xl text-center">
            <h2 id="home-sifrei" className="font-serif text-4xl font-bold sm:text-5xl">כל התנ״ך, מאמר אחר מאמר</h2>
            <p className="mt-4 text-lg leading-relaxed text-muted">לכל פרק פתיחה, מאמרים על פי חז״ל והמפרשים והמסר שלו. כל פסוק שמצוטט מקושר למקומו.</p>
            <Link href="/sifrei" data-home-sifrei className="press mt-6 inline-block rounded-lg bg-accent px-6 py-3 font-semibold text-bg">לכל הספרים</Link>
          </div>
          <ContinueReading compact />
        </section>
      )}

      <HomeDesk />
      <SeasonBand />

      {verse && (
        <section data-home="verse" aria-label="פסוק היום" className="klaf-strip" data-day-verse>
          <Link href={`/sifrei/${verse.code}`}>
            <span className="klaf-verse">{(VERSES as Record<string, string>)[verse.code]}</span>
            <span className="klaf-from">פסוק היום, מתוך ספר {verse.he}</span>
          </Link>
        </section>
      )}

      <Suspense fallback={null}>
        <WeekParasha />
      </Suspense>

      <section data-home="siddur" aria-labelledby="home-siddur" className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <PrayerNow names={names} />
        </div>
      </section>

      <section data-home="daily" aria-label="הלימוד היומי" className="bg-surface-2">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <Suspense fallback={<DafYomiSkeleton />}>
            <DafYomiCard />
          </Suspense>
          <div className="mt-12 grid gap-10 border-t border-line pt-10 md:grid-cols-3">
            <ContinueCard />
            <Suspense fallback={<div className="shimmer min-h-40 rounded-xl" />}>
              <HalachaYomitCard />
            </Suspense>
            {today && (
              <Link href={studyHref(`${today.ref}.${today.segment}`)} className="group block">
                <p className="text-sm text-muted">מחלוקת היום · {today.heRef}</p>
                <p className="mt-2 font-serif text-2xl font-bold group-hover:text-accent">{today.topic}</p>
                <p className="mt-2 line-clamp-3 leading-relaxed text-muted">{today.question}</p>
              </Link>
            )}
          </div>
        </div>
      </section>

      <section data-home="school" aria-labelledby="home-school" className="home-extra mx-auto max-w-6xl px-4 pt-16 sm:pt-24">
        <h2 id="home-school" className="font-serif text-4xl font-bold sm:text-5xl">לכיתה, לבית ולשולחן שבת</h2>
        <ul className="mt-6 grid gap-x-12 md:grid-cols-2" data-home-school>
          {([
            [`/stories/${story.id}`, story.t, "סיפור מהתנ״ך וההלכה שחכמים למדו ממנו. בכל יום סיפור אחר."],
            ["/shabbat", "מרכז השבת", "זמנים, הכנות, קידוש ושאלות לשולחן."],
            ["/holidays", "חגים ומועדים", "דף אחד לכל חג: מקור, הכנות, תפילות ועלון."],
            ["/kids", "סיפורי התורה לילדים", "ספר מצויר לכל פרשה ולכל חג, עם הקראה."],
            ["/alon", "עלון שבת מאויר", "חמש גרסאות לכל פרשה ולכל חג, מגיל 4 ועד מבוגרים, מוכנות להדפסה."],
            ["/gates", "שערי לימוד", "פסוק לכל מצב, מלכים ונביאים, נשות התנ״ך ומידה בשבוע."],
            ["/stories", "כל הסיפורים", "סיפורים מהתנ״ך עם הגמרא, הפסק ושאלות לדיון."],
            ["/teach", "למורים", "דף עבודה ודף תשובות מכל פרק בתנ״ך."],
            ["/learn", "לתלמידים", "חידון תנ״ך, פסוקים בעל פה ודפי צביעה."],
          ] as const).map(([h, t, x]) => <li key={h} className="border-b border-line"><Link href={h} className="group block py-6"><b className="font-serif text-2xl group-hover:text-accent">{t}</b><span className="mt-1 block text-lg leading-relaxed text-muted">{x}</span></Link></li>)}
        </ul>
      </section>

      <div data-home="shelves" className="home-extra mx-auto w-full max-w-6xl px-4 py-16 sm:py-24">
        <LibraryShelves />
      </div>

      <section data-home="disputes" className="home-extra border-t border-line" aria-labelledby="home-disputes">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:py-24 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 id="home-disputes" className="font-serif text-4xl font-bold">
              מפת המחלוקות
            </h2>
            <p className="mt-3 max-w-md leading-relaxed text-muted">
              <FlipNumber n={stats.count} label="מחלוקות" />
            </p>
            <p className="mt-3 max-w-md leading-relaxed text-muted">
              כל מחלוקת מחולקת לשיטות, ולכל שיטה המפרשים שמחזיקים בה, עם הלשון המלאה במקור. {stats.count} מחלוקות ו-{stats.commentators} מפרשים במפה, מתוך ספרייה של{" "}
              {BOOKS.length} ספרים.
            </p>
            <Link href="/disputes" className="press mt-6 inline-block rounded-lg bg-accent px-5 py-2.5 font-semibold text-bg">
              לכל המחלוקות
            </Link>
          </div>
          <ul className="grid content-start sm:grid-cols-2 sm:gap-x-8">
            {stats.refs.slice(0, 10).map((r) => (
              <li key={r.ref} className="border-b border-line">
                <Link href={studyHref(r.ref)} className="flex min-h-12 items-center justify-between gap-3 hover:text-accent">
                  <span className="font-serif text-lg">{heRefFromUrl(r.ref)}</span>
                  <span className="text-sm text-muted">{r.n === 1 ? "מחלוקת אחת" : `${r.n} מחלוקות`}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <HomeLayout />
      <PersonalOpen art={EMBLEMS} />
      <section style={{ order: 91 }} data-theme="night" className="home-close" aria-labelledby="home-close">
        <SkyScene fixed="night" />
        <div className="relative z-[1] mx-auto max-w-2xl px-4 pb-72 pt-20 text-center">
          <h2 id="home-close" className="font-serif text-4xl font-bold sm:text-5xl">לסיום היום</h2>
          <p className="mt-4 text-lg leading-relaxed text-muted">סיפור קצר, קריאת שמע שעל המיטה, ומחר ממשיכים מאותו מקום.</p>
          <p className="mx-auto mt-5 max-w-xl font-serif text-2xl leading-relaxed" data-close-line>{story.hal}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/siddur/bedtime-shema" className="press rounded-lg bg-accent px-6 py-3 font-semibold text-bg">קריאת שמע שעל המיטה</Link>
            <Link href={`/stories/${story.id}`} className="press rounded-lg border border-line bg-surface px-6 py-3 font-semibold hover:border-accent">סיפור היום</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
