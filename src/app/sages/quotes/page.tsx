import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import LIST from "@/data/sages-list.json";
import { sageQuotes, sets } from "@/lib/know-sets";
const description = "מאה חכמים, מן הזוגות ועד האחרונים, ומשפט מדברי כל אחד, גזור מן המקור.";
export const metadata: Metadata = { title: "משפט אחד מכל חכם", description, openGraph: { title: "משפט אחד מכל חכם", description, images: [ogPage("/sages/quotes")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  const q = sageQuotes(), kind = new Map((LIST as string[][]).map((r) => [r[0], r[1]])), names = [...(LIST as string[][]).map((r) => r[0]), ...sets("amoraim").map((x) => x.f[0])], H: Record<string, string> = { תנא: "תנאים", אמורא: "אמוראים", גאון: "גאונים", ראשון: "ראשונים", אחרון: "אחרונים" }, O = Object.keys(H);
  const l = [...q].map(([n, c]) => ({ n, c, g: kind.get(n) ?? "אמורא" })).sort((a, b) => O.indexOf(a.g) - O.indexOf(b.g)), none = names.filter((n) => !q.has(n));
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="משפט אחד מכל חכם" d={description} scene="light-book" up={{ href: "/sages", label: "חכמי ישראל" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">כאן אין סיכום ואין פרפרזה: כל משפט הועתק כלשונו מן המשנה, מן הגמרא או מספרו של החכם. הסימונים שנוספו במהדורות החדשות הוסרו.</p><FilterList label="חיפוש חכם או מילה" unit="ציטוטים" className="mt-6" items={l.map(({ n, c, g }, i) => ({ k: n, s: `${n} ${c.t}`, el: <>{(i === 0 || l[i - 1].g !== g) && <h2 className="pt-10 pb-3 font-serif text-4xl font-bold">{H[g]}</h2>}<figure className="border-t border-line py-6" data-quote><blockquote className="max-w-3xl font-serif text-2xl leading-loose">{c.t}</blockquote><figcaption className="mt-1 flex flex-wrap items-center gap-x-5"><b className="text-lg">{n}</b>{c.href ? <Link href={c.href} className={LINK}>{c.he}</Link> : <span className="text-muted">{c.he}</span>}</figcaption></figure></> }))} /><p className="mt-8 max-w-2xl text-muted">עוד לא הובא ציטוט מאת: {none.join(", ")}. לחלקם לא נשאר ספר, או שאין באתר נוסח פתוח שאפשר להעתיק ממנו.</p></main>;
}
