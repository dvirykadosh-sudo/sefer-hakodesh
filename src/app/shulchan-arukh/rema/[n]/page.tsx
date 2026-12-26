import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TopHead from "@/components/ui/TopHead";
import { siman } from "@/lib/shulchan-local";
import { hebNumeral } from "@/lib/story-labels";
type Props = { params: Promise<{ n: string }> };
export const revalidate = 604800;
export const generateStaticParams = () => [];
const get = async (p: Props["params"]) => { const { n } = await p; return /^[1-9]\d{0,2}$/.test(n) ? siman(+n) : null; };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await get(params); if (!s) return { title: "הסימן לא נמצא" };
  const title = `סימן ${hebNumeral(s.n)}: מרן והרמ״א`, description = s.title;
  return { title, description, openGraph: { title, description, images: [ogPage("/shulchan-arukh/rema")] } };
}
export default async function RemaSiman({ params }: Props) {
  const s = await get(params); if (!s) notFound();
  return <main className="mx-auto max-w-6xl px-4 py-8" data-rema={s.n}><TopHead t={`סימן ${hebNumeral(s.n)}`} d={s.title} up={{ href: "/shulchan-arukh/rema", label: "מרן והרמ״א" }} />
    <div className="sticky top-16 z-[1] mt-6 hidden grid-cols-2 gap-14 border-b border-line bg-bg py-3 font-serif text-2xl font-bold md:grid" aria-hidden><span>מרן, הבית יוסף</span><span>הגהת הרמ״א</span></div>
    <ol>{s.seifim.map((q) => <li key={q.n} id={`s${q.n}`} className="scroll-mt-32 border-b border-line py-6"><h2 className="mb-2 text-lg text-gold"><Link href={`/study/Shulchan_Arukh,_Orach_Chayim.${s.n}.${q.n}`} className="inline-flex min-h-11 items-center">סעיף {hebNumeral(q.n)}</Link></h2><div className="grid gap-x-14 gap-y-4 md:grid-cols-2"><div><span className="text-muted md:hidden">מרן: </span><span className="font-serif text-xl leading-loose">{q.bits.filter((b) => !b.rema).map((b) => b.t).join(" ")}</span></div><div className={q.bits.some((b) => b.rema) ? "border-s-2 border-gold ps-5 md:border-0 md:ps-0" : "hidden text-muted md:block"}>{q.bits.some((b) => b.rema) ? <><span className="text-muted md:hidden">הרמ״א: </span>{q.bits.filter((b) => b.rema).map((b, i) => <p key={i} className="font-serif text-xl leading-loose">{b.t}</p>)}</> : "אין הגהה"}</div></div></li>)}</ol>
    <nav aria-label="סימנים סמוכים" className="mt-8 flex justify-between text-lg">{[s.n - 1, s.n + 1].map((n) => n > 0 && n < 698 ? <Link key={n} href={`/shulchan-arukh/rema/${n}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">סימן {hebNumeral(n)}</Link> : <span key={n} />)}</nav>
    <p className="mt-6 max-w-2xl text-lg text-muted">הנוסח: מגיני ארץ, למברג תרנ״ג, מ-Sefaria, נחלת הכלל. בעדות המזרח נוהגים בדרך כלל כמרן ובאשכנז כרמ״א, ויש מקומות שהמנהג אחר. למעשה שואלים רב.</p></main>;
}
