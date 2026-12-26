import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { TWO } from "@/data/musar";
import { heRefFromUrl } from "@/lib/refs";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
const description = "עשרים נושאי יסוד: מה כתב הרמב״ם, מה כתב הרמב״ן, ואיפה לקרוא אותם.";
export const metadata: Metadata = { title: "הרמב״ם והרמב״ן", description, openGraph: { title: "הרמב״ם והרמב״ן", description, images: [ogPage("/musar")] } };
const at = (r: string) => { const k = r.replace(/^Ramban_on_/, ""); return { h: `/study/${k}`, t: (k === r ? "" : "רמב״ן על ") + heRefFromUrl(k) }; };
const Src = ({ r }: { r: string }) => { if (!r) return null; const x = at(r); return <Link href={x.h} className={LINK}>{x.t}</Link>; };
export default function TwoPage() {
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="הרמב״ם והרמב״ן" d={description} scene="two-ways" up={{ href: "/musar", label: "מוסר ומחשבה" }} /><div className="mt-8 border-t border-line">{TWO.map(([t, a, b, ra, rb]) => <article key={t} className="border-b border-line py-7" data-two><h2 className="font-serif text-3xl font-bold">{t}</h2><div className="mt-2 grid gap-x-12 gap-y-4 text-lg leading-relaxed md:grid-cols-2"><div><h3 className="font-bold text-gold">הרמב״ם</h3><p>{a}</p><Src r={ra} /></div><div><h3 className="font-bold text-gold">הרמב״ן</h3><p>{b}</p><Src r={rb} /></div></div></article>)}</div>
    <p className="mt-6 max-w-2xl text-lg text-muted">אלה תמציות. שניהם כתבו באריכות, ולפעמים אותו נושא מופיע בספריהם בכמה פנים. לפני שמצטטים, קוראים במקור.</p></main>;
}
