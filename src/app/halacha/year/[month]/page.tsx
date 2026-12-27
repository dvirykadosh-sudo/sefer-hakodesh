import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TopHead from "@/components/ui/TopHead";
import FileButtons from "@/components/ui/FileButtons";
import BookDay from "@/components/halacha/BookDay";
import Dedication from "@/components/sifrei/Dedication";
import { MONTHS, YEAR, monthOf } from "@/lib/halacha-year";
import { hebNum } from "@/lib/sifrei";

type Props = { params: Promise<{ month: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => MONTHS.map((m) => ({ month: m.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = monthOf((await params).month);
  if (!m) return { title: "לא נמצא" };
  const title = `הלכה יומית, ${m.he} ${YEAR}`, description = `${m.days.slice(0, 3).map((x) => x.title).join("; ")} ועוד, הלכה לכל יום בחודש.`;
  return { title, description, openGraph: { title, description, images: [ogPage("/halacha/year")] } };
}

export default async function Page({ params }: Props) {
  const m = monthOf((await params).month);
  if (!m) notFound();
  const i = MONTHS.indexOf(m), prev = MONTHS[i - 1], next = MONTHS[i + 1];
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <TopHead t={`הלכה יומית, ${m.he}`} d={`${hebNum(1)} עד ${hebNum(m.days.length)} ב${m.he} ${YEAR}. הלכה, מקור וביאור לכל יום.`} up={{ href: "/halacha/year", label: `הלכה יומית ${YEAR}` }} />
      <div className="no-print mt-6 flex flex-wrap gap-3"><FileButtons file={`halacha-${m.id}`} he={`הלכה יומית, חודש ${m.he}`} /></div>
      <nav aria-label="ימי החודש" className="no-print hy-days">{m.days.map((x) => <a key={x.d} href={`#d${x.d}`} title={x.title}>{hebNum(x.d).replace(/[׳״]/g, "")}<span className="sr-only"> ב{m.he}, {x.title}</span></a>)}</nav>
      {m.days.map((x) => <BookDay key={x.d} x={x} month={m.he} />)}
      <p className="mt-10 leading-relaxed text-muted">הביאורים נועדו ללימוד ואינם פסק הלכה: בכל שאלה למעשה פונים לרב. הציטוטים מספריא, ושמות ההילולות מוויקיפדיה העברית (CC BY-SA).</p>
      <Dedication />
      <nav aria-label="מעבר בין חודשים" className="no-print mt-10 flex justify-between gap-4 border-t border-line pt-6 text-lg font-semibold">
        {prev ? <Link href={`/halacha/year/${prev.id}`} rel="prev" className="inline-flex min-h-11 items-center text-accent">{prev.he}</Link> : <span />}
        {next && <Link href={`/halacha/year/${next.id}`} rel="next" className="inline-flex min-h-11 items-center text-accent">{next.he}</Link>}
      </nav>
    </main>
  );
}
