import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { chains } from "@/lib/know-sets";
const description = "חמישים ושתיים הלכות, וחמש תחנות בכל אחת: תורה, משנה, גמרא, רמב״ם ושולחן ערוך.";
export const metadata: Metadata = { title: "מן הפסוק אל הפסק", description, openGraph: { title: "מן הפסוק אל הפסק", description, images: [ogPage("/halacha/roots")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  const l = chains(), groups = [...new Set(l.map((x) => x.g))];
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="מן הפסוק אל הפסק" d={description} scene="path" up={{ href: "/halacha", label: "הלכה יומית" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">המקום אינו תמיד המקור היחיד של ההלכה: זו דרך אחת ללכת מן הפסוק ועד הפסק. להלכה למעשה שואלים רב.</p><nav aria-label="קבוצות" className="no-print mt-5 flex flex-wrap gap-x-5">{groups.map((g, i) => <a key={g} href={`#g${i}`} className={LINK}>{g}</a>)}</nav><FilterList label="חיפוש הלכה" unit="הלכות" className="mt-4" items={l.map(({ g, t, steps }, i) => { const first = i === 0 || l[i - 1].g !== g; return { k: t, s: `${g} ${t}`, el: <>{first && <h2 id={`g${groups.indexOf(g)}`} className="scroll-mt-24 pt-10 pb-3 font-serif text-4xl font-bold">{g}</h2>}<details className="border-t border-line" data-chain><summary className="flex min-h-14 cursor-pointer items-center font-serif text-2xl font-bold">{t}</summary><ol className="pb-6">{steps.map((s, n) => <li key={s.k} className="grid grid-cols-[2rem_1fr] gap-x-3"><span aria-hidden="true" className="flex flex-col items-center"><span className="mt-2 block h-3 w-3 rounded-full bg-accent" />{n < steps.length - 1 && <span className="w-px flex-1 bg-line" />}</span><div className="pb-5"><h3 className="font-bold">{s.k}</h3>{s.x && <p className="text-lg leading-relaxed">{s.x}</p>}{s.t && <p className="mt-1 max-w-2xl font-serif text-xl leading-loose">{s.t}</p>}<Link href={s.href} className={LINK}>{s.he}</Link></div></li>)}</ol></details></> }; })} /></main>;
}
