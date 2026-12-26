import type { Metadata } from "next";
import Link from "next/link";
import OfflineSave from "@/components/pwa/SavePage";
import NamePsalm from "@/components/school/NamePsalm";
import PassageText from "@/components/study/PassageText";
import TopHead from "@/components/ui/TopHead";
import { ogPage } from "@/lib/og";
import { hebNumeral } from "@/lib/story-labels";
import { psalm } from "@/lib/tanakh-sets";

const description = "מזמורי תהילים לרפואת חולה, מוכנים לקריאה: חמישה מזמורים קצרים, הסדר המלא, ופסוקים לפי אותיות השם.";
export const metadata: Metadata = { title: "תהילים לחולה", description, openGraph: { title: "תהילים לחולה", description, images: [ogPage("/tehillim/sick")] } };
const SHORT = [20, 6, 30, 121, 130];
const FULL = [20, 6, 9, 13, 16, 17, 18, 22, 23, 28, 30, 31, 32, 33, 37, 38, 39, 41, 49, 55, 56, 69, 86, 88, 89, 90, 91, 102, 103, 104, 107, 116, 118, 142, 143, 148];
type P = { searchParams: Promise<{ all?: string }> };
export default async function SickPage({ searchParams }: P) {
  const all = (await searchParams).all === "1", list = all ? FULL : SHORT, tab = "press inline-flex min-h-14 flex-1 items-center justify-center rounded-lg border px-4 text-center text-lg font-semibold";
  return (
    <main className="mx-auto max-w-3xl px-4 py-8" data-sick={list.length}>
      <TopHead t="תהילים לחולה" d="נכנסים וקוראים. לא צריך לבחור כלום." scene="harp" up={{ href: "/tehillim", label: "תהילים" }} />
      <div className="no-print mt-8 flex gap-3"><Link href="/tehillim/sick" aria-current={!all ? "page" : undefined} className={`${tab} ${!all ? "border-accent bg-accent text-bg" : "border-line bg-surface"}`}>חמישה מזמורים</Link><Link href="/tehillim/sick?all=1" aria-current={all ? "page" : undefined} className={`${tab} ${all ? "border-accent bg-accent text-bg" : "border-line bg-surface"}`}>הסדר המלא, {FULL.length}</Link></div>
      {all && <nav aria-label="מזמורים" className="no-print mt-6 flex flex-wrap gap-2">{list.map((n) => <a key={n} href={`#p${n}`} className="press grid min-h-11 min-w-12 place-items-center rounded-lg border border-line bg-surface px-2 font-serif text-lg hover:border-accent">{hebNumeral(n)}</a>)}</nav>}
      <div className="mt-8">{list.map((n) => { const p = psalm(n); return p ? <PassageText key={n} id={`p${n}`} p={p} title={`מזמור ${hebNumeral(n)}`} /> : <p key={n}><Link href={`/study/Psalms.${n}`}>מזמור {hebNumeral(n)}</Link></p>; })}</div>
      <h2 id="name" className="mt-10 scroll-mt-20 font-serif text-4xl font-bold">לפי אותיות השם</h2>
      <p className="mt-3 text-lg leading-relaxed text-muted">פסוקים ממזמור קי״ט לפי שם החולה. השם לא נשמר ולא נשלח.</p>
      <NamePsalm />
      <p className="mt-10 border-t border-line pt-6 text-lg leading-relaxed">יהי רצון שהלימוד והתפילה יהיו לרפואת שמעון רפאל בן מילכה ולרפואת כל חולי ישראל.</p>
      <p className="mt-3 leading-relaxed text-muted">בקהילות שונות נוהגים לומר מזמורים אחרים ובסדר אחר. אפשר לומר כל מזמור, ואם יש לכם מנהג, המשיכו בו.</p>
      <OfflineSave path="/tehillim/sick" label="שמירה במכשיר, לקריאה בלי רשת" />
    </main>
  );
}
