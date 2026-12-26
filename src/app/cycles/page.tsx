import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { addDays, gregDate, hebrewDate, inRange, parseIso, todayIso } from "@/lib/halacha-days";
import { studyHref } from "@/lib/refs";
import { getDailyLearning, type DailyItem } from "@/lib/sefaria";
import { within } from "@/lib/within";

export const dynamic = "force-dynamic";
const description = "כל מחזורי הלימוד היומיים בדף אחד: דף יומי, משנה, הלכה, רמב״ם, תנ״ך וירושלמי.";
export const metadata: Metadata = { title: "מחזורי הלימוד", description, openGraph: { title: "מחזורי הלימוד", description, images: [ogPage("/cycles")] } };
const HE: Record<string, [string, string]> = { "Daf Yomi": ["דף יומי", "דף גמרא ביום, מחזור של כשבע שנים וחצי"], "Daily Mishnah": ["משנה יומית", "שתי משניות ביום"], "Halakhah Yomit": ["הלכה יומית", "קטע מהשולחן ערוך"], "Daily Rambam": ["רמב״ם, פרק ביום", "משנה תורה, מחזור של כשלוש שנים"], "Daily Rambam (3 Chapters)": ["רמב״ם, שלושה פרקים", "משנה תורה בפחות משנה"], "Tanakh Yomi": ["תנ״ך יומי", "קטע מנביאים ומכתובים"], "Yerushalmi Yomi": ["ירושלמי יומי", "דף תלמוד ירושלמי"], "Daf a Week": ["דף שבועי", "דף גמרא אחד לכל השבוע"], "Parashat Hashavua": ["פרשת השבוע", "הפרשה של השבת הקרובה"] };

export default async function CyclesPage({ searchParams }: { searchParams: Promise<{ date?: string | string[] }> }) {
  const want = (await searchParams).date, today = todayIso();
  const iso = typeof want === "string" && parseIso(want) && inRange(want) ? want : today, date = parseIso(iso)!;
  let items: DailyItem[] = [];
  try { items = (await within(getDailyLearning(date), 12_000)).items.filter((i) => HE[i.titleEn]); } catch { /* מוצגת הודעה */ }
  const A = "inline-flex min-h-12 items-center rounded-lg border border-line px-5 font-semibold hover:border-accent";
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ label: "מחזורי הלימוד" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">מחזורי הלימוד</h1>
      <p className="mt-4 text-lg text-muted">{hebrewDate(date)}, {gregDate(date)}</p>
      <nav aria-label="מעבר בין ימים" className="mt-5 flex flex-wrap gap-3"><Link className={A} href={`/cycles?date=${addDays(iso, -1)}`}>היום הקודם</Link>{iso !== today && <Link className={A} href="/cycles">היום</Link>}<Link className={A} href={`/cycles?date=${addDays(iso, 1)}`}>היום הבא</Link></nav>
      {items.length ? <ul className="mt-6" data-cycles>{items.map((i) => <li key={i.titleEn + i.url} className="border-b border-line py-6"><h2 className="font-serif text-2xl font-bold">{HE[i.titleEn][0]}</h2><p className="text-muted">{HE[i.titleEn][1]}</p><Link href={studyHref(i.studyRef!)} className="inline-flex min-h-11 items-center text-xl text-accent underline underline-offset-4">{i.displayHe}</Link></li>)}</ul>
        : <p role="alert" className="mt-8 rounded-2xl border border-line bg-surface p-6 text-lg">לוח הלימוד לא נטען כרגע. אפשר לנסות שוב בעוד כמה דקות.</p>}
      <p className="mt-8 flex flex-wrap gap-x-8 text-lg">{[["/chok", "חק לישראל"], ["/plans", "תוכנית לימוד אישית"], ["/siyum-together", "סיום משותף"], ["/teach/year", "לוח שנת הלימודים"]].map(([u, t]) => <Link key={u} href={u} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{t}</Link>)}</p>
    </main>
  );
}
