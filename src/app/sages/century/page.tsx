import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { centuries } from "@/lib/centuries";
import { toHebrewNumeral } from "@/lib/refs";
const description = "בכל מאה: מה אירע, מי חי, ואילו ספרים נכתבו.";
export const metadata: Metadata = { title: "מאה אחר מאה", description, openGraph: { title: "מאה אחר מאה", description, images: [ogPage("/sages/century")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  const l = centuries(), name = (n: number) => `המאה ה־${toHebrewNumeral(n)}`;
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="מאה אחר מאה" d={description} scene="library" up={{ href: "/sages", label: "חכמי ישראל" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">חכם מופיע במאה שבה עמד בשנות פעילותו העיקריות. לפי השנים שבידינו, וחלקן משוערות. את התנאים והאמוראים אין מונים במאות אלא בדורות, והם בדפים שלהם: <Link href="/sages/tannaim" className={LINK}>התנאים</Link> ו<Link href="/sages/amoraim" className={LINK}>האמוראים</Link>.</p><nav aria-label="מאות" className="no-print mt-5 flex flex-wrap gap-2">{l.map((c) => <a key={c.n} href={`#c${c.n}`} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-line px-3 hover:border-accent">{toHebrewNumeral(c.n)}</a>)}</nav>{l.map((c) => <section key={c.n} id={`c${c.n}`} aria-labelledby={`h${c.n}`} className="scroll-mt-24 border-t border-line py-10" data-century><h2 id={`h${c.n}`} className="font-serif text-4xl font-bold">{name(c.n)} <span className="font-sans text-lg font-normal text-muted"><bdi>{(c.n - 1) * 100 + 1}–{c.n * 100}</bdi></span></h2>{c.events.length > 0 && <ul className="mt-3 max-w-3xl text-lg leading-relaxed">{c.events.map((e) => <li key={e.t}><b>{e.t}.</b> {e.x}</li>)}</ul>}{c.sages.length > 0 && <><h3 className="mt-6 font-bold text-accent">חכמים וספרים</h3><ul className="grid gap-x-10 sm:grid-cols-2">{c.sages.map((s) => <li key={s.n} className="border-b border-line py-3"><b className="font-serif text-xl">{s.n}</b>{s.place && <span className="text-muted"> {s.place}</span>}{s.books && <p>{s.books}</p>}</li>)}</ul></>}{c.also.length > 0 && <p className="mt-4 max-w-3xl">ועוד במאה הזאת: {c.also.map((s) => s.n).join(", ")}.</p>}</section>)}</main>;
}
