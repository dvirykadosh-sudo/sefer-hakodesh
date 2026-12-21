import Link from "next/link";
import { Suspense } from "react";
import DafYomiCard, { DafYomiSkeleton } from "@/components/DafYomiCard";
import RefJumpBar from "@/components/RefJumpBar";
import AskForm from "@/components/ask/AskForm";
import ContinueCard from "@/components/ContinueCard";
import LibraryShelves from "@/components/LibraryShelves";
import ContinueReading from "@/components/sifrei/ContinueReading";
import BrandEmblem from "@/components/ui/BrandEmblem";
import HalachaYomitCard from "@/components/home/HalachaYomitCard";
import { prisma } from "@/lib/db";
import { heRefFromUrl, studyHref } from "@/lib/refs";
import CountUp from "@/components/home/CountUp";
import DiceLink from "@/components/home/DiceLink";
import FloatingLetters from "@/components/fun/FloatingLetters";
import HomeGreeting from "@/components/HomeGreeting";
import HolidayBanner from "@/components/HolidayBanner";
import { BOOKS } from "@/lib/catalog";
import { itemOfDay } from "@/lib/extras";
import { getAllDisputes, getFeaturedDisputeId } from "@/lib/disputes-server";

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

export default async function HomePage() {
  const [stats, all, featuredId] = await Promise.all([getDisputeStats(), getAllDisputes(), getFeaturedDisputeId()]);
  const today = all.find((d) => d.id === featuredId) ?? itemOfDay(all);
  return (
    <main className="pb-20">
      <section className="relative overflow-hidden border-b border-line">
        <FloatingLetters />
        <div className="relative mx-auto max-w-4xl px-4 pb-12 pt-12 sm:pt-16">
          {/* שער הספר */}
          <div className="sefer-frame animate-pop relative rounded-sm px-5 pb-8 pt-9 text-center sm:px-10">
            {/* נר דולק בערכת הלילה */}
            <span aria-hidden className="candle absolute end-5 top-5 flex-col items-center sm:end-8 sm:top-6" data-candle>
              <span className="candle-flame" />
              <span className="candle-body" />
            </span>
            <div className="flex flex-col items-center" data-home-brand>
              <BrandEmblem size={72} />
              <span className="brand-title mt-1 font-serif text-2xl font-black">ספר הקודש</span>
            </div>
            <HomeGreeting />
            <p className="orn-rule mx-auto mt-2 max-w-md text-xs tracking-[0.25em] sm:text-sm">
              <span>תנ״ך · משנה · תלמוד · מדרש · הלכה</span>
            </p>
            <h1 className="animate-fade-up mt-4 font-serif text-5xl font-black leading-tight sm:text-7xl">
              <span className="gilt">ספר הקודש</span>
            </h1>
            <p className="animate-fade-up mt-2 font-serif text-xl text-ink/90 sm:text-2xl" style={{ ["--i" as string]: 1 }}>
              כל ספרי הקודש, <span className="text-gradient">במקום אחד ומאיר</span>
            </p>
            <p className="animate-fade-up font-rashi mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg" style={{ ["--i" as string]: 2 }}>
              עם פירוש רש״י, תוספות, הרמב״ן, הריטב״א, אבן עזרא והתרגומים — ומפת מחלוקות לפי מפרש, לראות בבת אחת מי אומר מה
            </p>
            <p className="orn-rule mx-auto mt-5 max-w-xs" aria-hidden>
              <span>❦</span>
            </p>
            <div className="animate-fade-up mx-auto mt-5 max-w-3xl text-start" style={{ ["--i" as string]: 4 }}>
              <RefJumpBar />
            </div>
            <div className="animate-fade-up mx-auto mt-5 max-w-3xl text-start" style={{ ["--i" as string]: 5 }}>
              <p className="orn-rule mb-3 text-xs text-muted">
                <span>או שאלו כל דבר — בלי AI, מתוך המקורות</span>
              </p>
              <AskForm />
            </div>
            <div className="mx-auto mt-6 flex max-w-xl flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
              {(
                [
                  [BOOKS.length, "ספרים"],
                  [stats.count, "מחלוקות ממופות"],
                  [stats.commentators, "מפרשים במפה"],
                ] as const
              ).map(([n, label]) => (
                <div key={label} className="flex items-baseline gap-1.5">
                  <CountUp value={n} className="font-serif text-xl font-black text-gold" />
                  <span className="text-muted">{label}</span>
                </div>
              ))}
              <DiceLink />
            </div>
          </div>
        </div>
        <HolidayBanner />
      </section>

      <div className="mx-auto mt-10 max-w-6xl px-4">
        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="animate-fade-up" style={{ ["--i" as string]: 1 }}>
            <Suspense fallback={<DafYomiSkeleton />}>
              <DafYomiCard />
            </Suspense>
          </div>
          <div className="grid gap-6">
            <div className="animate-fade-up" style={{ ["--i" as string]: 3 }}>
              <ContinueCard />
            </div>
            {today && (
              <Link href={studyHref(`${today.ref}.${today.segment}`)} className="sefer-frame animate-fade-up lift block rounded-sm p-5" style={{ ["--i" as string]: 4 }}>
                <p className="text-xs font-semibold text-gold">✦ מחלוקת היום · {today.heRef}</p>
                <p className="mt-1 font-serif text-lg font-bold">{today.topic}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{today.question}</p>
              </Link>
            )}
            <Link
              href="/disputes"
              className="animate-fade-up lift group relative overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-sm"
              style={{ ["--i" as string]: 5 }}
            >
              <span aria-hidden className="absolute -end-4 -top-4 text-7xl opacity-15 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
                ⚖️
              </span>
              <p className="text-sm font-medium text-muted">מפת מחלוקות לפי מפרש</p>
              <p className="mt-2 font-serif text-2xl font-bold">
                <span className="text-gradient text-4xl">{stats.count}</span> מחלוקות ממופות
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {stats.refs.map((r, i) => (
                  <span
                    key={r.ref}
                    className="animate-pop rounded-full px-2.5 py-0.5 text-xs font-medium"
                    style={{ ["--i" as string]: i + 6, background: `color-mix(in oklab, ${["var(--c-bavli)", "var(--c-tanakh)", "var(--c-mishnah)", "var(--c-yerushalmi)"][i % 4]} 16%, var(--surface))` }}
                  >
                    {heRefFromUrl(r.ref)} · {r.n}
                  </span>
                ))}
              </div>
              <p className="mt-4 text-sm font-semibold text-accent">
                לחקר המחלוקות <span className="inline-block transition-transform group-hover:-translate-x-1">←</span>
              </p>
            </Link>
          </div>
        </div>

        <div className="mt-16">
          <Link href="/sifrei" className="press group mb-10 block rounded-3xl border-2 border-gold/60 bg-surface px-6 py-5 text-center transition hover:-translate-y-0.5 hover:border-accent hover:shadow-md" data-home-sifrei>
            <span className="orn-h font-serif text-3xl font-bold">ספרי הקודש</span>
            <span className="mt-1 block text-muted">ספרי עיון על כל התנ״ך — לכל פרק מאמרים והמסר, והתורה לפי פרשות השבוע</span>
            <span className="mt-2 inline-block font-bold text-accent">לקריאה <span className="inline-block transition-transform group-hover:-translate-x-1">←</span></span>
          </Link>
          <Suspense fallback={null}>
            <HalachaYomitCard />
          </Suspense>
          <ContinueReading compact />
          <LibraryShelves />
          <nav aria-label="עוד בספרייה" className="mt-6 flex flex-wrap justify-center gap-2 text-sm">
            {[
              ["/library", "📚 אינדקס כל הספרים"],
              ["/dictionary", "📖 מילון וראשי תיבות"],
              ["/tools", "🧮 גימטריה ותאריך עברי"],
              ["/calendar", "🗓️ לוח שנה עברי"],
              ["/help", "🧭 איך משתמשים"],
            ].map(([href, label]) => (
              <Link key={href} href={href} className="press rounded-full border-2 border-line bg-surface px-4 py-1.5 hover:border-accent">
                {label}
              </Link>
            ))}
          </nav>
        </div>

      </div>
    </main>
  );
}
