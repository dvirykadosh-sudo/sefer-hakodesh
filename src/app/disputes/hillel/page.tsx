import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { countOf } from "@/lib/count";
import { allMishnayot, mishnahHref } from "@/lib/mishnah-local";
import { hebNumeral } from "@/lib/story-labels";
const description = "כל המשניות שבהן נזכרים בית שמאי ובית הלל יחד, לפי סדרים ומסכתות.";
export const metadata: Metadata = { title: "בית שמאי ובית הלל", description, openGraph: { title: "בית שמאי ובית הלל", description, images: [ogPage("/disputes/hillel")] } };
export const dynamic = "force-static";
const plain = (s: string) => s.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
export default function HillelPage() {
  const l = allMishnayot().filter((x) => /שמאי/.test(x.t) && /הלל/.test(x.t)), groups = new Map<string, typeof l>();
  for (const x of l) groups.set(x.b.he, [...(groups.get(x.b.he) ?? []), x]);
  // עדויות פרקים ד׳ וה׳: המקום שבו המשנה עצמה אוספת את קולי בית שמאי וחומרי בית הלל
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="בית שמאי ובית הלל" d={description} scene="two-ways" up={{ href: "/disputes", label: "מחלוקות" }} />
      <p className="mt-6 max-w-2xl text-lg leading-relaxed">{countOf(l.length, "משניות")} ב־{countOf(groups.size, "מסכתות")}. ברוב המקומות בית שמאי מחמירים. המשניות שבהן הם המקלים נאספו במסכת עדויות: <Link href="/study/Mishnah_Eduyot.4" className="text-accent underline underline-offset-4">פרק ד׳</Link> <Link href="/study/Mishnah_Eduyot.5" className="text-accent underline underline-offset-4">ופרק ה׳</Link>. <Link href="/sugyot/Eruvin.13b" className="text-accent underline underline-offset-4">למה נפסקה הלכה כבית הלל</Link></p>
      <div className="mt-8 border-t border-line">{[...groups].map(([b, xs]) => <details key={b} className="border-b border-line" data-hillel><summary className="flex min-h-14 cursor-pointer items-baseline justify-between gap-4 py-3"><span className="font-serif text-2xl font-bold">{b.replace(/^משנה /, "")}</span><span className="text-muted">{countOf(xs.length, "משניות")}</span></summary>
        <ul className="pb-4">{xs.map((x) => <li key={`${x.c}.${x.m}`} className="py-3"><Link href={mishnahHref(x)} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">פרק {hebNumeral(x.c)}, משנה {hebNumeral(x.m)}</Link><p className="font-serif text-xl leading-relaxed">{plain(x.t)}</p></li>)}</ul></details>)}</div>
    </main>
  );
}
