import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { getDailyLearning } from "@/lib/sefaria";
import { hebrewDateParts } from "@/lib/lashon";
import { readableHalachaRef } from "@/lib/ref-text";
import { addDays, gregDate, inRange, monthDays, parseIso, todayIso } from "@/lib/halacha-days";
import { toHebrewNumeral } from "@/lib/refs";
import { within } from "@/lib/within";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { openGraph: { images: [ogPage("/halacha/month")] }, title: "הלכה יומית — לוח החודש" };

type Props = { searchParams: Promise<{ date?: string }> };

export default async function HalachaMonthPage({ searchParams }: Props) {
  const sp = await searchParams;
  const today = todayIso();
  const anchor = sp.date && parseIso(sp.date) ? sp.date : today;
  const days = monthDays(anchor).filter((d) => inRange(d));
  const rows = await Promise.all(
    days.map(async (iso) => {
      try {
        const d = await within(getDailyLearning(parseIso(iso)!), 15_000);
        return { iso, text: d.items.find((i) => i.titleEn === "Halakhah Yomit")?.displayHe ?? "" };
      } catch {
        return { iso, text: "לא נטען" };
      }
    }),
  );
  const first = parseIso(anchor)!;
  const monthName = new Intl.DateTimeFormat("he-IL", { month: "long", year: "numeric" }).format(first);
  const prevMonth = addDays(`${anchor.slice(0, 8)}01`, -1);
  const nextMonth = addDays(`${anchor.slice(0, 8)}${String(days.length ? new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate() : 28).padStart(2, "0")}`, 1);
  const heb = (iso: string) => hebrewDateParts(parseIso(iso)!);
  const [h1, h2] = [heb(days[0] ?? anchor), heb(days.at(-1) ?? anchor)];
  const heSpan = h1 && h2 ? `${h1.monthHe === h2.monthHe ? h1.monthHe : `${h1.monthHe}–${h2.monthHe}`} ${h2.text.split(" ").pop()}` : "";
  const weekday = new Intl.DateTimeFormat("he-IL", { weekday: "long" });
  const nav = "press rounded-lg border border-line bg-surface px-4 py-2 font-semibold hover:border-accent";
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/halacha", label: "הלכה יומית" }, { label: "לוח החודש" }]} />
      <header className="mt-3 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="font-semibold text-muted">הלכה יומית, לוח החודש</p>
          <h1 className="font-serif text-5xl font-bold sm:text-6xl">{heSpan || monthName}</h1>
          <p className="mt-1 text-lg text-muted">{monthName}</p>
        </div>
        <nav className="flex gap-2" aria-label="חודשים">
          <Link href={`/halacha/month?date=${prevMonth}`} className={nav}>החודש הקודם</Link>
          <Link href={`/halacha/month?date=${nextMonth}`} className={nav}>החודש הבא</Link>
        </nav>
      </header>
      {days.length === 0 && <p className="mt-8 text-lg text-muted">אין לוח לחודש הזה. אפשר לראות עד שנה קדימה ושנה אחורה.</p>}
      <ol className="mt-4 gap-x-10 md:columns-2" data-halacha-month>
        {rows.map((r) => {
          const d = parseIso(r.iso)!;
          const h = heb(r.iso);
          const now = r.iso === today;
          return (
            <li key={r.iso} className={`break-inside-avoid border-b ${d.getDay() === 6 ? "border-gold" : "border-line"}`}>
              <Link href={`/halacha?date=${r.iso}`} className={`group flex items-center gap-4 rounded-lg px-2 py-3 ${now ? "bg-accent-soft" : ""}`} aria-current={now ? "date" : undefined}>
                <span className="w-14 shrink-0 text-center font-serif text-2xl font-bold text-accent">{h ? toHebrewNumeral(h.day) : d.getDate()}</span>
                <span className="min-w-0">
                  <span className="block text-sm text-muted">{d.getDay() === 6 ? "שבת" : weekday.format(d)}, {gregDate(d).replace(/\s\d{4}$/, "")}{now ? ", היום" : ""}</span>
                  <span className="block font-serif text-lg font-bold leading-snug group-hover:text-accent">{r.text ? readableHalachaRef(r.text) : "אין הלכה רשומה"}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
