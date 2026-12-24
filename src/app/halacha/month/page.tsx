import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { getDailyLearning } from "@/lib/sefaria";
import { addDays, gregDate, inRange, monthDays, parseIso, todayIso } from "@/lib/halacha-days";
import { within } from "@/lib/within";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "הלכה יומית — לוח החודש" };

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
        return { iso, text: d.items.find((i) => i.titleEn === "Halakhah Yomit")?.displayHe ?? "—" };
      } catch {
        return { iso, text: "לא נטען" };
      }
    }),
  );
  const first = parseIso(anchor)!;
  const monthName = new Intl.DateTimeFormat("he-IL", { month: "long", year: "numeric" }).format(first);
  const prevMonth = addDays(`${anchor.slice(0, 8)}01`, -1);
  const nextMonth = addDays(`${anchor.slice(0, 8)}${String(days.length ? new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate() : 28).padStart(2, "0")}`, 1);
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/halacha", label: "הלכה יומית" }, { label: "לוח החודש" }]} />
      <h1 className="orn-h mt-3 text-center font-serif text-4xl font-bold">{monthName}</h1>
      <nav className="mt-3 flex justify-center gap-2" aria-label="חודשים">
        <Link href={`/halacha/month?date=${prevMonth}`} className="press rounded-xl border-2 border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-accent">‹ חודש קודם</Link>
        <Link href={`/halacha/month?date=${nextMonth}`} className="press rounded-xl border-2 border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-accent">חודש הבא ›</Link>
      </nav>
      <ol className="mt-6 space-y-2">
        {rows.map((r) => (
          <li key={r.iso}>
            <Link href={`/halacha?date=${r.iso}`} className={`press flex items-baseline gap-3 rounded-2xl border-2 bg-surface px-4 py-3 transition hover:border-accent ${r.iso === today ? "border-gold" : "border-line"}`} aria-current={r.iso === today ? "date" : undefined}>
              <span className="w-28 shrink-0 text-sm text-muted">{gregDate(parseIso(r.iso)!)}</span>
              <span className="min-w-0 flex-1 font-serif text-lg font-bold">{r.text}</span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
