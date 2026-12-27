import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TopHead from "@/components/ui/TopHead";
import { onkelos, targumChapter } from "@/lib/onkelos";
import { heRefFromUrl, toHebrewNumeral } from "@/lib/refs";
type P = { params: Promise<{ book: string; n: string }> };
export const dynamic = "force-static";
export const generateStaticParams = () => [];
export async function generateMetadata({ params }: P): Promise<Metadata> { const { book, n } = await params, t = `${heRefFromUrl(`${book}.${n}`)} עם אונקלוס`, description = "הפסוק, התרגום, ומילה מול מילה."; return { title: t, description, openGraph: { title: t, description, images: [ogPage("/targum")] } }; }
export default async function Page({ params }: P) {
  const { book, n } = await params, c = Number(n), l = /^[1-9]\d?$/.test(n) ? targumChapter(book, c) : null;
  if (!l) notFound();
  const last = onkelos()[book].length, LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t={heRefFromUrl(`${book}.${c}`)} d="הפסוק, תרגום אונקלוס, ומילה מול מילה." scene="scroll-window" up={{ href: "/targum", label: "ארמית עם אונקלוס" }} />
    <p className="mt-6 max-w-2xl text-lg leading-relaxed">כשמספר המילים שווה בשתי השפות, כל מילה עומדת מול חברתה. כשהתרגום מוסיף או מקצר, מופיע הפסוק ומתחתיו התרגום.</p>
    <ol className="mt-8">{l.map((v) => <li key={v.n} id={`v${v.n}`} className="scroll-mt-24 border-t border-line py-5" data-tv><p className="text-muted">{toHebrewNumeral(v.n)}</p>{v.pairs ? <ul className="flex flex-wrap gap-x-6 gap-y-4">{v.pairs.map(([h, a], i) => <li key={i} className="text-center font-serif"><span className="block text-2xl">{h}</span><span className="block text-xl text-accent" lang="arc">{a}</span></li>)}</ul> : <><p className="font-serif text-2xl leading-loose">{v.he}</p><p className="font-serif text-xl leading-loose text-accent" lang="arc">{v.ar}</p></>}</li>)}</ol>
    <nav aria-label="פרקים" className="no-print mt-8 flex flex-wrap gap-x-8">{c > 1 && <Link href={`/targum/${book}/${c - 1}`} className={LINK}>לפרק הקודם</Link>}{c < last && <Link href={`/targum/${book}/${c + 1}`} className={LINK}>לפרק הבא</Link>}<Link href={`/study/${book}.${c}`} className={LINK}>לפרק עם המפרשים</Link></nav><p className="mt-6 text-muted">נוסח התרגום: לפי התאג׳ התימני, מתוך ויקיטקסט ודרך Sefaria, ברישיון CC BY-SA.</p></main>;
}
