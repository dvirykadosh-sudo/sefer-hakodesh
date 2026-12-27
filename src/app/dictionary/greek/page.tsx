import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { mishnahSource, sets } from "@/lib/know-sets";
const description = "חמישים ושמונה מילים שנכנסו ללשון חכמים, ומשנה לכל מילה.";
export const metadata: Metadata = { title: "מילים יווניות ולטיניות במשנה", description, openGraph: { title: "מילים יווניות ולטיניות במשנה", description, images: [ogPage("/dictionary/greek")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="מילים יווניות ולטיניות במשנה" d={description} scene="library-shelf" up={{ href: "/dictionary", label: "מילון" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">הרבה מן המילים האלה חיות בעברית עד היום. ליד כל מילה כתובה השפה שממנה באה, לפי המקובל במילונים.</p><FilterList label="חיפוש מילה או פירוש" unit="מילים" className="mt-6" items={sets("greek").map(({ f: [w, lang, x, r] }) => { const s = mishnahSource(r); return { k: w, s: `${w} ${lang} ${x}`, el: <article className="border-t border-line py-4" data-greek><h2 className="font-serif text-2xl font-bold">{w} <small className="font-sans text-base font-normal text-muted">{lang}</small></h2><p className="text-lg leading-relaxed">{x}</p>{s && <details><summary className="flex min-h-11 cursor-pointer items-center text-accent">{s.he}</summary><p className="max-w-2xl font-serif text-xl leading-loose">{s.v[0].t}</p><Link href={s.href} className={LINK}>לפתוח במקום</Link></details>}</article> }; })} /></main>;
}
