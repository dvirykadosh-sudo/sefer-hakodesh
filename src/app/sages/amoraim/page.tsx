import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import LIST from "@/data/sages-list.json";
import { heRef, sageQuotes, sets } from "@/lib/know-sets";
const description = "חמישים ושלושה מחכמי התלמוד: מתי ואיפה חיו, ממי למדו, ומשפט אחד משלהם.";
export const metadata: Metadata = { title: "אמוראים", description, openGraph: { title: "אמוראים", description, images: [ogPage("/sages/amoraim")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  const q = sageQuotes(), l = [...(LIST as string[][]).filter((r) => r[1] === "אמורא").map(([n, , era, place, t, , x, ref]) => ({ n, era, place, t, x, ref })), ...sets("amoraim").map(({ f: [n, era, place, t, x] }) => ({ n, era, place, t, x, ref: "" }))];
  const ORD = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שביעי"], gen = (e: string) => ORD.findIndex((o) => e.includes(o)), s = [...l].sort((a, b) => gen(a.era) - gen(b.era));
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="אמוראים" d={description} scene="beit-midrash" up={{ href: "/sages", label: "חכמי ישראל" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">האמוראים פירשו את המשנה בארץ ישראל ובבבל, בערך מן השנה 220 עד השנה 500. החלוקה לדורות היא לפי המקובל, ויש בה חילוקי דעות. הציטוט מובא בלשון הגמרא, ולפעמים אמר אותו חכם בשם רבו.</p><FilterList label="חיפוש שם, מקום או רב" unit="חכמים" className="mt-6" items={s.map((a, i) => { const c = q.get(a.n), g = gen(a.era), first = i === 0 || gen(s[i - 1].era) !== g; return { k: a.n, s: `${a.n} ${a.place} ${a.t} ${a.era}`, el: <>{first && <h2 className="pt-10 pb-3 font-serif text-4xl font-bold">הדור ה{ORD[g]}</h2>}<article className="grid gap-x-10 gap-y-3 border-t border-line py-6 md:grid-cols-[1fr_1.1fr]" data-amora><div><h3 className="font-serif text-3xl font-bold">{a.n}</h3><p className="text-muted">{a.place}. {a.t && `למד אצל ${a.t}`}</p><p className="mt-1 text-lg leading-relaxed">{a.x}</p>{a.ref && a.ref !== c?.href.slice(7) && <Link href={`/study/${a.ref}`} className={LINK}>עוד עליו: {heRef(a.ref)}</Link>}</div>{c && <blockquote className="border-s-2 border-accent ps-4"><p className="font-serif text-xl leading-loose">{c.t}</p><Link href={c.href} className={LINK}>{c.he}</Link></blockquote>}</article></> }; })} /></main>;
}
