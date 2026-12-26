import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { SEDER_SCENE } from "@/components/ui/PageScene";
import { countOf } from "@/lib/count";
import { mishnahText, slugOf, TRACTATES, tractateNotes } from "@/lib/mishnah-local";

const description = "שישה סדרים, שישים ושלוש מסכתות: על מה כל מסכת, ומה יש בכל פרק.";
export const metadata: Metadata = { title: "מבוא למשנה", description, openGraph: { title: "מבוא למשנה", description, images: [ogPage("/mishnah")] } };
export default function MishnahPage() {
  const sedarim = [...new Set(TRACTATES.map((b) => b.group))];
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <TopHead t="המשנה, מסכת אחר מסכת" d={description} scene="beit-midrash" />
      <nav aria-label="דרכים ללמוד" className="mt-8 flex flex-wrap gap-3">{[["/mishnah/day", "שתי משניות ביום"], ["/mishnah/name", "משניות לפי אותיות השם"]].map(([h, t]) => <Link key={h} href={h} className="press inline-flex min-h-14 items-center rounded-xl bg-accent px-7 text-lg font-bold text-bg">{t}</Link>)}</nav>
      {sedarim.map((s, si) => <section key={s} className="mt-14"><div className="ms-seder">{SEDER_SCENE[s] && /* eslint-disable-next-line @next/next/no-img-element */ <img src={`/scenes/${SEDER_SCENE[s]}-s.webp`} alt="" loading="lazy" width={800} height={450} />}<h2>{s}</h2></div>
        <p className="mt-1"><Link href={`/mishnah/seder/${["zeraim", "moed", "nashim", "nezikin", "kodashim", "taharot"][si]}`} className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">לדף {s}</Link></p><ul className="mt-2 grid gap-x-10 sm:grid-cols-2">{TRACTATES.filter((b) => b.group === s).map((b) => { const t = mishnahText(b), n = tractateNotes(b); return <li key={b.en}><Link href={`/mishnah/${slugOf(b)}`} className="block h-full border-b border-line py-4 hover:text-accent"><b className="font-serif text-2xl">{b.he.replace(/^משנה /, "")}</b><span className="ms-3 text-muted">{countOf(t.length, "פרקים")}</span>{n && <span className="mt-1 block leading-relaxed text-muted">{n.k.join(", ")}</span>}</Link></li>; })}</ul></section>)}
    </main>
  );
}
