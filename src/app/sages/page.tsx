import { ogPage } from "@/lib/og";
import PageScene from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Link from "next/link";
import PickQuiz from "@/components/school/PickQuiz";
import PrintButton from "@/components/school/PrintButton";
import SageList, { type Sage } from "@/components/school/SageList";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import LIST from "@/data/sages-list.json";
import { heRefFromUrl, toHebrewNumeral } from "@/lib/refs";

const description = "התנאים, האמוראים, הגאונים, הראשונים והאחרונים: מתי ואיפה חיו, ממי למדו ואת מי לימדו.";
export const metadata: Metadata = { title: "חכמי ישראל", description, openGraph: { title: "חכמי ישראל", description, images: [ogPage("/sages")] } };
const GROUPS: [string, string][] = [["תנא", "הזוגות והתנאים"], ["אמורא", "האמוראים"], ["גאון", "הגאונים"], ["ראשון", "הראשונים"], ["אחרון", "האחרונים"]];
const refOf = (r: string) => { const [b, c, v] = r.split("."); return v ? `${heRefFromUrl(`${b}.${c}`)}, ${toHebrewNumeral(Number(v))}` : heRefFromUrl(r); };

export default function SagesPage() {
  const list: Sage[] = LIST.map(([n, k, era, place, from, to, x, r]) => ({ n, k, era, place, from, to, x, href: !r ? "" : r[0] === "@" ? `/commentators/${encodeURIComponent(r.slice(1))}` : `/study/${r}`, ref: !r ? "" : r[0] === "@" ? "עוד על החכם ופירושיו" : `מקור: ${refOf(r)}` }));
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <PageScene name="tzfat" y="55%" />
      <Breadcrumbs items={[{ label: "חכמי ישראל" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">חכמי ישראל</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{description} לתנאים ולאמוראים יש גם מקור. קשרי הרב והתלמיד הושוו לוויקיפדיה.</p>
      <SageList list={list} groups={GROUPS} />
      <PickQuiz title="מי אמר, מי כתב?" ask="על איזה חכם מדובר?" pairs={list.filter((s) => s.x.length > 24).map((s) => ({ q: s.x, a: s.n }))} />
      <nav aria-label="עוד על החכמים" className="mt-8 grid gap-x-10 sm:grid-cols-2">{([["/sages/tannaim", "חמישים התנאים"], ["/sages/amoraim", "האמוראים, דור אחר דור"], ["/sages/lands", "חכמים לפי ארצות"], ["/sages/century", "מאה אחר מאה"], ["/sages/poskim", "איך כל פוסק מכריע"], ["/sages/quotes", "משפט אחד מכל חכם"]] as const).map(([h, t]) => <Link key={h} href={h} className="flex min-h-12 items-center border-t border-line text-lg text-accent underline underline-offset-4">{t}</Link>)}</nav>
      <p><Link href="/commentators" className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">המפרשים על ציר הזמן</Link></p>
      <div className="no-print mt-6"><PrintButton label="הדפסת הרשימה" /></div>
    </main>
  );
}
