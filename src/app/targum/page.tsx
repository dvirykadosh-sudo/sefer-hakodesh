import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { TORAH5, onkelos, targumWords } from "@/lib/onkelos";
import { heRef } from "@/lib/know-sets";
import { toHebrewNumeral } from "@/lib/refs";
const description = "המילים שחוזרות הכי הרבה בתרגום, והתורה כולה מילה מול מילה.";
export const metadata: Metadata = { title: "ארמית עם אונקלוס", description, openGraph: { title: "ארמית עם אונקלוס", description, images: [ogPage("/targum")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
const HE = ["בראשית", "שמות", "ויקרא", "במדבר", "דברים"];
export default function Page() {
  const w = targumWords();
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="ארמית עם אונקלוס" d={description} scene="library" up={{ href: "/dictionary", label: "מילון" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">מי שמכיר מאה מן המילים האלה מבין חלק גדול מן התרגום. ליד כל מילה כתוב מה היא מתרגמת ברוב המקומות, וכמה פעמים היא באה בתורה. הספירה נעשתה באתר מתוך התרגום עצמו.</p><h2 className="mt-10 font-serif text-3xl font-bold">מילה מול מילה</h2>{TORAH5.map((b, i) => <details key={b} className="border-b border-line"><summary className="flex min-h-12 cursor-pointer items-center font-serif text-2xl font-bold">{HE[i]}</summary><p className="flex flex-wrap gap-2 pb-4">{onkelos()[b].map((_, c) => <Link key={c} href={`/targum/${b}/${c + 1}`} prefetch={false} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-line px-2 hover:border-accent">{toHebrewNumeral(c + 1)}</Link>)}</p></details>)}<h2 className="mt-10 font-serif text-3xl font-bold">המילים שחוזרות</h2><FilterList label="חיפוש בארמית או בעברית" unit="מילים" className="mt-4 grid gap-x-10 sm:grid-cols-2" items={w.map((x) => ({ k: x.ar, s: `${x.ar.replace(/[\u0591-\u05c7]/g, "")} ${x.he}`, el: <p className="grid grid-cols-[1fr_1fr_auto] items-baseline gap-x-3 border-t border-line py-1" data-tw><b className="font-serif text-2xl">{x.ar}</b><span className="text-lg">{x.he}</span><Link href={`/targum/${x.ex.split(".")[0]}/${x.ex.split(".")[1]}#v${x.ex.split(".")[2]}`} prefetch={false} className={LINK} aria-label={`${x.n} פעמים. דוגמה: ${heRef(x.ex)}`}>{x.n}</Link></p> }))} /><p className="mt-6 text-muted">נוסח התרגום: לפי התאג׳ התימני, מתוך ויקיטקסט ודרך Sefaria, ברישיון CC BY-SA.</p></main>;
}
