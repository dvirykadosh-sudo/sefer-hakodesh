import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckOne } from "@/components/school/Checklist";
import TopHead from "@/components/ui/TopHead";
import { MIDDOT } from "@/data/middot";
import { todayIso } from "@/lib/halacha-days";
import { hdate, utc } from "@/lib/hebrew-year";
import { kitText } from "@/lib/kit-text";
import { middaDays } from "@/lib/know-sets";
import { softName } from "@/lib/puzzles";
import { toHebrewNumeral } from "@/lib/refs";
const description = "מידה אחת לכל חודש, ושלושים צעדים קטנים. לכל שלושה ימים מקור אחד.";
export const metadata: Metadata = { title: "מידה לחודש", description, openGraph: { title: "מידה לחודש", description, images: [ogPage("/musar/month")] } };
export const dynamic = "force-dynamic";
const HE: Record<string, string> = { Tishri: "תשרי", Heshvan: "חשוון", Kislev: "כסלו", Tevet: "טבת", Shevat: "שבט", Adar: "אדר", Nisan: "ניסן", Iyar: "אייר", Sivan: "סיוון", Tamuz: "תמוז", Av: "אב", Elul: "אלול" };
export default async function Page({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const now = hdate(utc(todayIso())), cur = now.m.startsWith("Adar") ? "Adar" : now.m, want = (await searchParams).m, id = want ?? cur, m = MIDDOT.find((x) => x.m === id); if (!m) notFound();
  const days = middaDays(m.m), today = id === cur ? now.d : 0, t = days[today - 1], src = t && kitText(t.ref);
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="מידה לחודש" d={description} scene="path" up={{ href: "/musar", label: "מוסר" }} />
    <h2 className="mt-8 font-serif text-5xl font-bold">{HE[m.m]}: {m.t}</h2><p className="mt-3 max-w-2xl text-xl leading-relaxed">{m.x}</p>
    {t && src && <section className="mt-8 rounded-2xl border border-gold p-6 sm:p-8" data-today={today}><p className="text-muted">הצעד של היום, {toHebrewNumeral(today)} ב{HE[m.m]}</p><p className="mt-2 font-serif text-3xl font-bold leading-snug sm:text-4xl">{t.step}</p><p className="mt-4 font-serif text-xl leading-loose">{softName(src.v[0].t)} <Link href={src.href} className="font-sans text-base text-accent underline underline-offset-4">{src.he}</Link></p><CheckOne id={`mid:${now.y}:${m.m}:${today}`} label="עשיתי" /></section>}
    <h2 className="mt-12 font-serif text-3xl font-bold">שלושים הצעדים</h2><ol className="mt-3">{Array.from({ length: 10 }, (_, i) => days.slice(i * 3, i * 3 + 3)).map((d, i) => { const s = kitText(d[0].ref); return <li key={i} className="border-t border-line py-5">{s && <p className="max-w-2xl font-serif text-xl leading-loose">{softName(s.v[0].t)} <Link href={s.href} className="inline-flex min-h-11 items-center font-sans text-base text-accent underline underline-offset-4">{s.he}</Link></p>}<ul>{d.map((x, j) => { const n = i * 3 + j + 1; return <li key={n} aria-current={n === today ? "date" : undefined} className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-3 aria-[current]:font-bold"><b className="font-serif text-xl text-gold">{toHebrewNumeral(n)}</b><span className="text-lg">{x.step}</span><CheckOne id={`mid:${now.y}:${m.m}:${n}`} label="עשיתי" /></li>; })}</ul></li>; })}</ol>
    <p className="mt-4 text-muted">בחודש של עשרים ותשעה ימים עושים את שני הצעדים האחרונים ביום אחד.</p>
    <nav aria-label="חודשים" className="no-print mt-8 flex flex-wrap gap-x-5">{MIDDOT.map((x) => <Link key={x.m} href={`/musar/month?m=${x.m}`} aria-current={x.m === m.m ? "page" : undefined} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4 aria-[current]:font-bold aria-[current]:no-underline">{HE[x.m]}: {x.t}</Link>)}</nav></main>;
}
