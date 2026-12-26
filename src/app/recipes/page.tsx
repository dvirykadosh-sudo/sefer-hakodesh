import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import FilterList from "@/components/words/FilterList";
import PrintButton from "@/components/school/PrintButton";
import TopHead from "@/components/ui/TopHead";
import { RECIPES } from "@/data/family";
import { ART } from "@/data/kid-art";
const description = "שנים עשר מתכונים, וליד כל אחד ההלכה והמנהג ששייכים לו.";
export const metadata: Metadata = { title: "מתכונים לשבת ולחג", description, openGraph: { title: "מתכונים לשבת ולחג", description, images: [ogPage("/recipes")] } };
export default function Page() {
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="מתכונים לשבת ולחג" d={description} /><div className="mt-4"><PrintButton label="הדפסת המתכונים" /></div><FilterList label="חיפוש מתכון או חג" unit="מתכונים" className="mt-4" items={RECIPES.map((r) => ({ k: r.id, s: `${r.t} ${r.w} ${r.i.join(" ")}`, el: <article id={r.id} className="grid break-inside-avoid gap-8 border-b border-line py-9 md:grid-cols-[14rem_1fr]"><div><svg viewBox="0 0 100 100" className="k-art !h-24 !w-24" aria-hidden dangerouslySetInnerHTML={{ __html: ART[r.art] }} /><p className="mt-3 text-gold">{r.w}</p><h2 className="font-serif text-3xl font-bold">{r.t}</h2><ul className="mt-3 space-y-1 text-lg">{r.i.map((x) => <li key={x}>{x}</li>)}</ul></div><div><ol className="list-decimal space-y-2 ps-6 text-xl">{r.s.map((x) => <li key={x}>{x}</li>)}</ol><div className="mt-5 border-s-2 border-gold ps-4 text-lg leading-relaxed"><b>ההלכה והמנהג. </b>{r.h}</div></div></article> }))} /><p className="mt-8 text-lg text-muted">המתכונים נכתבו לעזר, ולא נוסו במטבח של האתר. ההלכות כאן כלליות, ובשאלה מעשית שואלים רב.</p></main>;
}
