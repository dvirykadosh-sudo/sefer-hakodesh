import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { YAAL } from "@/data/yaal-kgam";
import { heRefFromUrl } from "@/lib/refs";
const description = "הלכה כרבא, חוץ משש מחלוקות שנזכרות בסימן יע״ל קג״ם. מה נשאל בכל אחת, ומה אמר כל אחד מהם.";
export const metadata: Metadata = { title: "אביי ורבא", description, openGraph: { title: "אביי ורבא", description, images: [ogPage("/disputes/abaye-rava")] } };
export default function AbayeRavaPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="אביי ורבא" d={description} up={{ href: "/disputes", label: "מחלוקות" }} />
      <p className="mt-10 font-serif text-6xl font-bold tracking-widest sm:text-8xl" aria-label="יע״ל קג״ם">{YAAL.map((x) => x.l).join(" ")}</p>
      <ol className="mt-8 border-t border-line">{YAAL.map((x) => <li key={x.t} className="grid gap-x-8 border-b border-line py-8 sm:grid-cols-[5rem_1fr]" data-yaal><span aria-hidden className="font-serif text-6xl font-bold text-gold">{x.l}</span><div><h2 className="font-serif text-3xl font-bold">{x.t}</h2><p className="mt-2 text-xl leading-relaxed">{x.q}</p>
        <dl className="mt-4 grid gap-4 text-lg sm:grid-cols-2"><div className="border-s-2 border-accent ps-4"><dt className="font-bold">אביי. כמותו נפסק</dt><dd className="leading-relaxed">{x.ab}</dd></div><div className="border-s-2 border-line ps-4"><dt className="font-bold">רבא</dt><dd className="leading-relaxed">{x.ra}</dd></div></dl>
        <p className="mt-3"><Link href={`/study/${x.r}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{heRefFromUrl(x.r)}</Link></p></div></li>)}</ol>
      <p className="mt-8 max-w-2xl leading-relaxed text-muted">הכלל נאמר בגמרא: והלכתא כוותיה דאביי ביע״ל קג״ם. לסימן יש כמה פירושים אצל הראשונים, במיוחד לאות ל׳. כאן הוא לפי הפירוש המקובל. <Link href="/study/Bava_Metzia.22b" className="text-accent underline underline-offset-4">בבא מציעא כ״ב ע״ב</Link></p>
    </main>
  );
}
