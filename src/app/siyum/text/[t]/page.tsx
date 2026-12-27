import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import PrintButton from "@/components/school/PrintButton";
import TopHead from "@/components/ui/TopHead";
import { countOf } from "@/lib/count";
import { mishnahText, slugOf, tractate, TRACTATES } from "@/lib/mishnah-local";
type P = { params: Promise<{ t: string }> };
interface H { hadran: string[]; kaddish: { t: string; x: string[] }[] }
const short = (s: string) => s.replace(/^(Mishnah|Pirkei)_/, "");
export const generateStaticParams = () => TRACTATES.map((b) => ({ t: short(slugOf(b)) }));
export const dynamicParams = false;
const name = (b: { he: string }) => b.he.replace(/^משנה /, "");
export async function generateMetadata({ params }: P): Promise<Metadata> { const b = tractate((await params).t); if (!b) return {}; const title = `סיום מסכת ${name(b)}`, description = "ההדרן, הקדיש והמשנה האחרונה."; return { title, description, openGraph: { title, description, images: [ogPage("/siyum/text")] } }; }
/** הערות קצרות שבתוך התפילה מוצגות בגופן קטן */
const Line = ({ x }: { x: string }) => x.startsWith("@") ? <h3 className="mt-6 text-lg font-semibold text-muted">{x.slice(1)}</h3> : <p className="mt-3 font-serif text-2xl leading-loose">{x.split(/(\([^)]*\))/).map((p, i) => (/^\(/.test(p) ? <small key={i} className="text-lg text-muted">{p}</small> : p))}</p>;
export default async function Page({ params }: P) {
  const b = tractate((await params).t); if (!b) notFound();
  const he = name(b), text = mishnahText(b), last = text.at(-1)!.at(-1)!, h = JSON.parse(readFileSync(join(process.cwd(), "content", "siddur", "hadran.json"), "utf8")) as H;
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t={`סיום מסכת ${he}`} d={`${countOf(text.length, "פרקים")}, ${countOf(text.flat().length, "משניות")}. ההדרן נאמר אחרי לימוד המשנה או הגמרא.`} scene="light-book" up={{ href: "/siyum/text", label: "נוסח סיום מסכת" }} />
    <p className="no-print mt-6 flex flex-wrap items-center gap-3"><PrintButton label="הדפסה" /><Link href={`/siyum?title=${encodeURIComponent(`מסכת ${he}`)}`} className="btn btn-2">תעודת סיום</Link></p>
    <section className="mt-8"><h2 className="font-serif text-3xl font-bold">לומדים יחד את המשנה האחרונה</h2><p className="mt-3 border-s-4 border-gold ps-5 font-serif text-2xl leading-loose">{last}</p></section>
    <section className="mt-10" data-hadran><h2 className="font-serif text-3xl font-bold">הדרן</h2>{h.hadran.map((x) => <Line key={x} x={x.replaceAll("§", he)} />)}</section>
    <section className="mt-10"><h2 className="font-serif text-3xl font-bold">הקדיש שאחרי הסיום</h2><p className="mt-2 max-w-2xl text-lg text-muted">נאמר במניין. יש הבדלים בין הקהילות, ולכן בודקים מה נוהגים אצלכם.</p>{h.kaddish.map((k) => <details key={k.t} className="mt-4 border-t border-line pt-2"><summary className="flex min-h-12 cursor-pointer items-center font-serif text-2xl font-bold">{k.t}</summary>{k.x.map((x) => <Line key={x} x={x} />)}</details>)}</section>
    <p className="mt-10 text-muted">נוסח ההדרן והקדיש מוויקיטקסט, ברישיון CC BY-SA 4.0. השם נכתב כאן ה׳.</p></main>;
}
