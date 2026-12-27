import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { mishnahSource, sets } from "@/lib/know-sets";
const description = "שני צדדים, משפט לכל צד, והמשנה המלאה.";
export const metadata: Metadata = { title: "מאה מחלוקות במשנה", description, openGraph: { title: "מאה מחלוקות במשנה", description, images: [ogPage("/disputes/mishnah")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
const WHO: Record<string, string> = { וחכמים: "חכמים", אליעזר: "רבי אליעזר", יהושע: "רבי יהושע", עקיבא: "רבי עקיבא", יהודה: "רבי יהודה", נורי: "רבי יוחנן בן נורי", "בן יעקב": "רבי אליעזר בן יעקב", "בן אליעזר": "רבי שמעון בן אלעזר", עזריה: "רבי אלעזר בן עזריה", "פרי האדמה": "דעה ראשונה", פסולה: "דעה ראשונה", הקונה: "דעה ראשונה" };
const side = (s: string) => { const [w, x] = s.split("~"); return [WHO[w] ?? w, x]; };
export default function Page() {
  const l = sets("machloket"), groups = [...new Set(l.map((x) => x.g))];
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="מאה מחלוקות במשנה" d={description} scene="two-ways" up={{ href: "/disputes", label: "מחלוקות" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">הסיכום קצר, ונכתב לאתר. המחלוקת עצמה כתובה במשנה, ולכן כדאי לפתוח אותה. להלכה למעשה שואלים רב.</p><nav aria-label="קבוצות" className="no-print mt-5 flex flex-wrap gap-x-5">{groups.map((g, i) => <a key={g} href={`#g${i}`} className={LINK}>{g}</a>)}</nav><FilterList label="חיפוש נושא או חכם" unit="מחלוקות" className="mt-4" items={l.map(({ g, f }, i) => { const s = mishnahSource(f[0]), first = i === 0 || l[i - 1].g !== g, a = side(f[2]), b = side(f[3]); return { k: `${i}`, s: `${g} ${f[1]} ${a.join(" ")} ${b.join(" ")}`, el: <>{first && <h2 id={`g${groups.indexOf(g)}`} className="scroll-mt-24 pt-10 pb-3 font-serif text-4xl font-bold">{g}</h2>}<article className="border-t border-line py-5" data-machloket><h3 className="font-serif text-2xl font-bold">{f[1]}</h3><dl className="mt-2 grid gap-x-10 gap-y-3 sm:grid-cols-2">{[a, b].map(([w, x]) => <div key={w}><dt className="font-bold text-accent">{w}</dt><dd className="text-lg leading-relaxed">{x}</dd></div>)}</dl>{s && <details className="mt-1"><summary className="flex min-h-11 cursor-pointer items-center text-accent">{s.he}</summary><p className="max-w-2xl font-serif text-xl leading-loose">{s.v.map((v) => v.t).join(" ")}</p><Link href={s.href} className={LINK}>לפתוח במקום</Link></details>}</article></> }; })} /></main>;
}
