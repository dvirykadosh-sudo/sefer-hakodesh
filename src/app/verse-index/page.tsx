import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { bookHe, groupByBook } from "@/lib/connection-groups";
import { countOf } from "@/lib/count";
import { parseHebrewRef, parseUrlRef } from "@/lib/refs";
import type { ConnectionGroup } from "@/lib/sefaria";
import { byMemory, localBook, plainText, verseRef } from "@/lib/tanakh-local";
import { verseUses } from "@/lib/verse-uses";
const description = "בוחרים פסוק, ורואים איפה דרשו אותו בגמרא, איפה הובא במדרש ואיזו הלכה נלמדה ממנו.";
export const metadata: Metadata = { title: "מפתח פסוקים", description, openGraph: { title: "מפתח פסוקים", description, images: [ogPage("/verse-index")] } };
type Props = { searchParams: Promise<{ q?: string }> };
const EX = [["Exodus.23.19", "לא תבשל גדי"], ["Leviticus.19.18", "ואהבת לרעך כמוך"], ["Deuteronomy.6.7", "ושיננתם לבניך"], ["Deuteronomy.8.10", "ואכלת ושבעת"], ["Exodus.20.8", "זכור את יום השבת"], ["Leviticus.23.40", "ולקחתם לכם"]];
const FIRST = ["Talmud", "Mishnah", "Tosefta", "Midrash", "Halakhah"];
const TITLE: Record<string, string> = { Talmud: "בתלמוד", Midrash: "במדרש", Halakhah: "בהלכה", Mishnah: "במשנה", Tosefta: "בתוספתא" };
function find(q: string): string | null {
  const ok = (r: string) => { const u = parseUrlRef(r); if (!u?.book || !u.focus.length) return null; const [b, c] = u.base.split("."); return localBook(b.replace(/_/g, " "))?.[Number(c) - 1]?.[u.focus[0] - 1] ? `${u.base}.${u.focus[0]}` : null; };
  if (/^[A-Za-z_]+\.\d+\.\d+$/.test(q)) return ok(q);
  try { const h = parseHebrewRef(q); if (h) { const r = ok(h.urlRef); if (r) return r; } } catch { /* לא מראה מקום */ }
  return byMemory(q).verses[0]?.ref ?? null;
}
export default async function VerseIndexPage({ searchParams }: Props) {
  const q = ((await searchParams).q ?? "").slice(0, 200).trim(), ref = q ? find(q) : null;
  let groups: ConnectionGroup[] | null = null;
  if (ref) { const i = ref.lastIndexOf("."); try { groups = await verseUses(ref.slice(0, i), Number(ref.slice(i + 1))); } catch { groups = null; } }
  const [b, c, v] = ref?.split(".") ?? [], main = groups?.filter((g) => FIRST.includes(g.category)).sort((x, y) => FIRST.indexOf(x.category) - FIRST.indexOf(y.category)) ?? [], rest = groups?.filter((g) => !FIRST.includes(g.category)) ?? [];
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="מפתח פסוקים" d={description} scene="library-shelf" />
      <form action="/verse-index" className="no-print mt-8 flex flex-wrap items-end gap-3"><label className="min-w-0 flex-1 text-lg">פסוק, או כמה מילים ממנו<input name="q" defaultValue={ref ? verseRef(ref) : q} required className="mt-1 block min-h-12 w-full rounded-lg border border-line bg-surface px-4 text-lg" /></label><button className="press min-h-12 rounded-lg bg-accent px-7 text-lg font-bold text-bg">הצגה</button></form>
      {!q && <ul className="mt-8 grid gap-x-10 sm:grid-cols-2">{EX.map(([r, t]) => <li key={r} className="border-b border-line"><Link href={`/verse-index?q=${r}`} className="block py-4 hover:text-accent"><span className="block font-serif text-2xl">{t}</span><span className="text-muted">{verseRef(r)}</span></Link></li>)}</ul>}
      {q && !ref && <p className="mt-8 text-lg">לא מצאנו פסוק כזה. אפשר לכתוב ״בראשית א א״ או כמה מילים מתוך הפסוק.</p>}
      {ref && <><p className="mt-10 font-serif text-3xl leading-loose">{plainText(localBook(b.replace(/_/g, " "))![Number(c) - 1][Number(v) - 1])}</p><p><Link href={`/study/${ref}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{verseRef(ref)}, עם המפרשים</Link></p>
        {!groups ? <p className="mt-6 text-lg">המפתח לא נטען עכשיו. <Link href={`/verse-index?q=${ref}`} className="text-accent underline underline-offset-4">לנסות שוב</Link></p> : !main.length ? <p className="mt-6 text-lg">לא רשום במפתח שהפסוק הובא בתלמוד, במדרש או בהלכה.</p> : main.map((g) => <section key={g.category} className="mt-10" data-uses={g.category}><h2 className="font-serif text-4xl font-bold">{TITLE[g.category]}</h2><p className="text-muted">{countOf(g.total, "מקומות")}</p>
          <dl className="mt-3">{groupByBook(g.items).map(([k, l]) => <div key={k} className="border-b border-line py-3 sm:grid sm:grid-cols-[12rem_1fr] sm:gap-6"><dt className="font-serif text-xl font-bold">{bookHe(l)}</dt><dd className="flex flex-wrap gap-x-5">{l.map((x) => { const t = x.heRef.replace(bookHe(l), "").replace(/^[,\s]+/, "") || x.heRef; return x.studyRef ? <Link key={x.ref} href={`/study/${x.studyRef}`} className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">{t}</Link> : <span key={x.ref} className="inline-flex min-h-11 items-center text-lg">{t}</span>; })}</dd></div>)}</dl></section>)}
        {rest.length > 0 && <p className="mt-8 text-lg text-muted">הובא גם ב: {rest.map((g) => `${g.label} (${g.total})`).join(", ")}.</p>}</>}
      <p className="mt-10 max-w-2xl leading-relaxed text-muted">המפתח בנוי מהקישורים של Sefaria ואינו שלם. לפעמים פסוק נזכר בסוגיה בלי שיש אליו קישור.</p>
    </main>
  );
}
