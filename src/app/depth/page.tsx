import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { kitText } from "@/lib/kit-text";
import { heRef, sets } from "@/lib/know-sets";
const description = "שנים עשר נושאים, וחמישה מקורות לכל אחד: מן התורה ועד ימינו.";
export const metadata: Metadata = { title: "נושא לעומק", description, openGraph: { title: "נושא לעומק", description, images: [ogPage("/depth")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
const ERA = ["התורה", "הנביאים והכתובים, או פסוק נוסף", "חז״ל", "הראשונים והאחרונים", "היום"];
export default function Page() {
  const l = sets("depth"), groups = [...new Set(l.map((x) => x.g))];
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="נושא לעומק" d={description} scene="library" up={{ href: "/sugyot", label: "סוגיות" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">קוראים לפי הסדר ורואים איך הרעיון גדל. לכל נושא יש שאלה פותחת, והיא מתאימה גם לשולחן שבת.</p><FilterList label="חיפוש נושא" unit="נושאים" className="mt-4" items={groups.map((g) => { const [t, q] = g.split("|"); return { k: t, s: g, el: <details className="border-t border-line" data-depth><summary className="cursor-pointer py-4"><b className="font-serif text-3xl">{t}</b><span className="block text-lg text-muted">{q}</span></summary><ol className="space-y-6 pb-8">{l.filter((x) => x.g === g).map(({ f }, i) => { const own = f[0] === "@היום", s = own ? null : kitText(f[0]); return <li key={i} className="border-s-2 border-gold ps-5"><h3 className="font-bold text-accent">{ERA[i]}</h3>{s && <p className="mt-1 max-w-2xl font-serif text-xl leading-loose">{s.v[0].t}</p>}<p className="mt-1 max-w-2xl text-lg leading-relaxed">{own && <b>{f[1]}. </b>}{f[2]}</p>{!own && <Link href={s?.href ?? `/study/${f[0]}`} className={LINK}>{s?.he ?? heRef(f[0])}</Link>}</li>; })}</ol></details> }; })} /></main>;
}
