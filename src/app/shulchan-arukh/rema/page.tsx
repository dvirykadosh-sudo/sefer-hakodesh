import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import FilterList from "@/components/words/FilterList";
import TopHead from "@/components/ui/TopHead";
import TOPICS from "@/data/sa-topics.json";
import { orachChayim, siman } from "@/lib/shulchan-local";
import { hebNumeral } from "@/lib/story-labels";
const description = "מרן הבית יוסף מימין והגהת הרמ״א משמאל, סעיף מול סעיף, בכל אורח חיים.";
export const metadata: Metadata = { title: "מרן והרמ״א זה מול זה", description, openGraph: { title: "מרן והרמ״א זה מול זה", description, images: [ogPage("/shulchan-arukh/rema")] } };
export default function RemaIndex() {
  const topics = TOPICS[0].t as [string, number, number][], all = Object.keys(orachChayim()).map((n) => siman(+n)!), glosses = all.reduce((s, x) => s + x.seifim.filter((q) => q.gloss).length, 0);
  const items = all.map((x) => { const t = topics.find(([, a, z]) => x.n >= a && x.n <= z)?.[0] ?? "", g = x.seifim.filter((q) => q.gloss).length; return { k: String(x.n), s: `${x.title} ${t} ${hebNumeral(x.n)}`, el: <Link href={`/shulchan-arukh/rema/${x.n}`} className="grid min-h-14 grid-cols-[4.5rem_1fr] items-center gap-3 py-2 text-lg hover:text-accent sm:grid-cols-[4.5rem_1fr_9rem]"><b className="font-serif text-xl">{hebNumeral(x.n)}</b><span>{x.title}</span><span className="hidden text-muted sm:block">{g ? `${g === 1 ? "הגהה אחת" : `${g} הגהות`}` : "בלי הגהה"}</span></Link> }; });
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="מרן והרמ״א זה מול זה" d={description} scene="two-ways" up={{ href: "/shulchan-arukh", label: "ארון ההלכה" }} />
    <p className="mt-6 max-w-2xl text-xl leading-relaxed">רבי יוסף קארו פסק לפי הרי״ף, הרמב״ם והרא״ש. רבי משה איסרליש הוסיף את מנהגי אשכנז, וקרא להוספה ״מפה״ על השולחן. ב־{glosses} סעיפים באורח חיים יש הגהה.</p>
    <FilterList label="חיפוש סימן: נושא או מספר" unit="סימנים" items={items} className="mt-6 divide-y divide-line border-y border-line" /></main>;
}
