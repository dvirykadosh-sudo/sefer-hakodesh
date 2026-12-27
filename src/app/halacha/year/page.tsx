import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FileButtons from "@/components/ui/FileButtons";
import FilterList from "@/components/words/FilterList";
import TodayLink from "@/components/halacha/TodayLink";
import Dedication from "@/components/sifrei/Dedication";
import { MONTHS, YEAR } from "@/lib/halacha-year";
import { hebNum } from "@/lib/sifrei";
import { countOf } from "@/lib/count";

const description = "הלכה לכל יום מתוך השולחן ערוך והמשנה ברורה, עם ביאור קצר ואמרה מפרקי אבות.";
export const metadata: Metadata = { title: `הלכה יומית לשנת ${YEAR}`, description, openGraph: { title: `הלכה יומית לשנת ${YEAR}`, description, images: [ogPage("/halacha/year")] } };
export const dynamic = "force-static";

export default function Page() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t={`הלכה יומית לשנת ${YEAR}`} d={description} scene="desk" up={{ href: "/halacha", label: "הלכה יומית" }} />
      <div className="no-print mt-6 flex flex-wrap gap-3">
        <TodayLink months={MONTHS.map((m) => [m.id, m.days[0].date, m.days.length])} />
        <FileButtons file="halacha-5787" he="הספר השלם" />
      </div>
      <h2 className="mt-14 font-serif text-3xl font-bold">חודשי השנה</h2>
      <ul className="mt-4 border-t border-line" data-hy-months>
        {MONTHS.map((m) => (
          <li key={m.id} className="border-b border-line">
            <Link href={`/halacha/year/${m.id}`} className="group flex min-h-16 items-baseline justify-between gap-4 py-4">
              <span className="font-serif text-2xl font-bold group-hover:text-accent">{m.he}</span>
              <span className="text-muted">{countOf(m.days.length, "ימים")}</span>
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="mt-14 font-serif text-3xl font-bold">כל הנושאים</h2>
      <FilterList label="חיפוש נושא" unit="ימים" className="mt-4 border-t border-line" items={MONTHS.flatMap((m) => m.days.map((x) => ({
        k: `${m.id}${x.d}`, s: `${x.title} ${x.items.map((i) => i[0]).join(" ")} ${hebNum(x.d)} ${m.he}`,
        el: <Link href={`/halacha/year/${m.id}#d${x.d}`} prefetch={false} className="group flex min-h-12 items-baseline justify-between gap-4 border-b border-line py-3"><span className="text-lg group-hover:text-accent">{x.title}</span><span className="shrink-0 text-muted">{hebNum(x.d)} ב{m.he}</span></Link>,
      })))} />
      <p className="mt-10 max-w-2xl leading-relaxed text-muted">הציטוטים הובאו מספריא כלשונם. הביאורים נועדו ללימוד ואינם פסק הלכה: בכל שאלה למעשה פונים לרב. שמות ההילולות לוקטו מוויקיפדיה העברית (CC BY-SA), וכדאי לברר את התאריך לפני שסומכים עליו.</p>
      <Dedication />
    </main>
  );
}
