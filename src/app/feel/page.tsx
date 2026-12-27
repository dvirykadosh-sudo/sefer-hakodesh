import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { knowOf, knowSource } from "@/lib/know";
import { softName } from "@/lib/puzzles";

const description = "מה עובר עליכם עכשיו? לכל מצב משפט אחד וארבעה פסוקים.";
export const metadata: Metadata = { title: "פסוקים לפי הרגשה", description, openGraph: { title: "פסוקים לפי הרגשה", description, images: [ogPage("/feel")] } };
export const dynamic = "force-static";
export default function Page() {
  const l = knowOf("mood");
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="פסוקים לפי הרגשה" d={description} scene="dawn-window" />
      <nav aria-label="מצבים" className="no-print mt-5 flex flex-wrap gap-x-5">{l.map((k, i) => <a key={k.t} href={`#m${i}`} className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">{k.t}</a>)}</nav>
      <FilterList label="או במילים שלכם" unit="מצבים" className="mt-4" items={l.map((k, i) => ({ k: k.t, s: `${k.t} ${k.words!.join(" ")}`, el: (
        <section id={`m${i}`} className="scroll-mt-24 border-t border-line py-7"><h2 className="font-serif text-4xl font-bold">{k.t}</h2><p className="mt-1 max-w-2xl text-lg leading-relaxed">{k.x}</p>
          <ul className="mt-3 space-y-4">{k.refs!.map((r) => { const s = knowSource(r); return s && <li key={r}><p className="max-w-3xl font-serif text-2xl leading-loose">{softName(s.v.map((v) => v.t).join(" "))}</p><Link href={s.href} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{s.he}</Link></li>; })}</ul>
        </section>) }))} />
      <p className="mt-8 max-w-2xl leading-relaxed">פסוק הוא חיזוק, לא טיפול. אם קשה לכם מאוד, דברו עם אדם קרוב. בישראל אפשר להתקשר לער״ן, 1201, בכל שעה.</p>
    </main>
  );
}
