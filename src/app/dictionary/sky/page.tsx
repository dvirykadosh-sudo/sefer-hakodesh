import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { sets } from "@/lib/know-sets";
import { kitText } from "@/lib/kit-text";
const description = "איך התנ״ך קורא לחודשים, לכוכבים, לרוחות ולכיוונים, עם הפסוק.";
export const metadata: Metadata = { title: "חודשים, כוכבים ורוחות", description, openGraph: { title: "חודשים, כוכבים ורוחות", description, images: [ogPage("/dictionary/sky")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  const l = sets("skywords"), groups = [...new Set(l.map((x) => x.g))];
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="חודשים, כוכבים ורוחות" d={description} scene="desk" up={{ href: "/dictionary", label: "מילון" }} /><nav aria-label="קבוצות" className="no-print mt-5 flex flex-wrap gap-x-5">{groups.map((g, i) => <a key={g} href={`#g${i}`} className={LINK}>{g}</a>)}</nav>{groups.map((g, i) => <section key={g} aria-labelledby={`g${i}`} className="mt-10"><h2 id={`g${i}`} className="scroll-mt-24 font-serif text-4xl font-bold">{g}</h2><ul className="mt-3">{l.filter((x) => x.g === g).map(({ f: [w, x, r] }) => { const s = kitText(r); return <li key={w} className="border-t border-line py-4" data-sky><h3 className="font-serif text-2xl font-bold">{w}</h3><p className="text-lg leading-relaxed">{x}</p>{s && <details><summary className="flex min-h-11 cursor-pointer items-center text-accent">{s.he}</summary><p className="max-w-2xl font-serif text-xl leading-loose">{s.v[0].t}</p><Link href={s.href} className={LINK}>לפתוח במקום</Link></details>}</li>; })}</ul></section>)}<p className="mt-8 max-w-2xl text-muted">שמות החודשים שאנו משתמשים בהם עלו מבבל. קודם לכן נקראו החודשים במספר, או בשמות כמו אביב, זיו, איתנים ובול. זיהוי הכוכבים אינו ודאי.</p></main>;
}
