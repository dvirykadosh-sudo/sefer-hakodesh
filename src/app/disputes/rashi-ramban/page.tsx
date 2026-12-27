import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { comment, sets } from "@/lib/know-sets";
import { kitText } from "@/lib/kit-text";
const description = "מקום אחד בכל פרשה שבו הרמב״ן מביא את רש״י ומציע דרך אחרת, או מוסיף עליו.";
export const metadata: Metadata = { title: "רש״י ורמב״ן, פרשה אחר פרשה", description, openGraph: { title: "רש״י ורמב״ן, פרשה אחר פרשה", description, images: [ogPage("/disputes/rashi-ramban")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  const l = sets("rashi-ramban");
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="רש״י ורמב״ן, פרשה אחר פרשה" d={description} scene="study-room" up={{ href: "/disputes", label: "מחלוקות" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">השאלה והסיכום נכתבו לאתר. הפירושים מובאים במלואם, כלשונם.</p><FilterList label="חיפוש פרשה או מילה" unit="פרשות" className="mt-4" items={l.map(({ f: [p, ref, q, a, b] }) => { const s = kitText(ref); return { k: p, s: `${p} ${q} ${a} ${b}`, el: <article className="border-t border-line py-6" data-rr><p className="text-muted">פרשת {p}</p><h2 className="font-serif text-3xl font-bold">{q}</h2>{s && <p className="mt-2 max-w-2xl font-serif text-xl leading-loose">{s.v[0].t} <Link href={s.href} className={LINK}>{s.he}</Link></p>}<div className="mt-3 grid gap-x-10 gap-y-4 sm:grid-cols-2">{([["רש״י", "Rashi", a], ["רמב״ן", "Ramban", b]] as const).map(([he, en, x]) => <section key={en}><h3 className="font-bold text-accent">{he}</h3><p className="text-lg leading-relaxed">{x}</p><details><summary className="flex min-h-11 cursor-pointer items-center text-accent">הפירוש המלא</summary><p className="font-serif text-lg leading-loose">{comment(en, ref)}</p></details></section>)}</div></article> }; })} /></main>;
}
