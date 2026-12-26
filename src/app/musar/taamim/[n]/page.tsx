import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TopHead from "@/components/ui/TopHead";
import { taam, TAAMIM } from "@/lib/musar";
import { softName } from "@/lib/puzzles";
type Props = { params: Promise<{ n: string }> };
export const revalidate = 604800;
export const generateStaticParams = () => [];
const get = async (p: Props["params"]) => { const { n } = await p; return /^[1-9]\d{0,2}$/.test(n) ? taam(+n) : null; };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const t = await get(params); if (!t) return { title: "המצווה לא נמצאה" }; const title = `מצווה ${t.n}: טעם`, description = t.t.replace(/[\u0591-\u05c7]/g, ""); return { title, description, openGraph: { title, description, images: [ogPage("/musar")] } }; }
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default async function TaamPage({ params }: Props) {
  const t = await get(params); if (!t) notFound(); const S = "font-serif text-2xl leading-[1.95]";
  return <main className="mx-auto max-w-3xl px-4 py-8" data-taam={t.n}><TopHead t={softName(t.t)} d={`ספר החינוך, מצווה ${t.n}`} up={{ href: "/musar/taamim", label: "טעמי המצוות" }} />
    <section className="mt-6 border-s-4 border-gold ps-5"><h2 className="text-lg font-bold text-gold">הטעם</h2>{t.root >= 0 ? <p className={S}>{softName(t.text[t.root])}</p> : <p className="text-xl">במצווה הזאת בעל החינוך לא כתב טעם נפרד. כל דבריו כאן למטה.</p>}{t.prev && <p className="text-lg text-muted">כאן בעל החינוך מפנה לטעם שכתב במצווה אחרת.</p>}</section>
    <section className="mt-10"><h2 className="font-serif text-3xl font-bold">כל דברי החינוך</h2><div className="mt-3 space-y-4">{t.text.map((p, i) => <p key={i} className={S}>{softName(p)}</p>)}</div></section>
    <nav aria-label="מצוות סמוכות" className="mt-8 flex justify-between border-t border-line pt-4 text-lg">{t.n > 1 ? <Link href={`/musar/taamim/${t.n - 1}`} className={LINK}>מצווה {t.n - 1}</Link> : <span />}<Link href={`/study/Sefer_HaChinukh.${t.n}`} className={LINK}>עם המפרשים</Link>{t.n < TAAMIM ? <Link href={`/musar/taamim/${t.n + 1}`} className={LINK}>מצווה {t.n + 1}</Link> : <span />}</nav>
    <p className="mt-4 text-muted">הנוסח: מהדורה מנוקדת של Sefaria, CC0. המספר לפי סדר ספר החינוך, ושונה ממניין הרמב״ם.</p></main>;
}
