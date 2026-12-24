import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { ART } from "@/data/kid-art";
import { HOLIDAYS, KID, parashot } from "@/lib/alon";

const description = "סיפורי התורה לילדים: סיפור קצר ומצויר לכל פרשה ולכל חג, עם הקראה, שאלה ודף צביעה.";
export const metadata: Metadata = { title: "סיפורי התורה לילדים", description, openGraph: { title: "סיפורי התורה לילדים", description } };

export default function KidsPage() {
  const list = parashot();
  const groups = [...[...new Set(list.map((p) => p.book))].map((b) => ({ h: b, items: list.filter((p) => p.book === b).map((p) => ({ id: p.id, he: p.he, mo: KID[p.id].mo[0] })) })), { h: "חגים ומועדים", items: HOLIDAYS.map((h) => ({ id: h.id, he: h.he, mo: h.kid.mo[0] })) }];
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ label: "סיפורי התורה" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">סיפורי התורה</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">סיפור קצר לכל פרשה ולכל חג. אפשר לקרוא יחד לפני השינה, או להקשיב.</p>
      {groups.map((g) => (
        <section key={g.h} className="mt-12" aria-label={g.h}>
          <h2 className="font-serif text-3xl font-bold">{g.h}</h2>
          <ul className="kid-grid">
            {g.items.map((x) => <li key={x.id}><Link href={`/kids/${x.id}`} className="press"><svg viewBox="0 0 100 100" className="k-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ART[x.mo] }} /><b>{x.he}</b></Link></li>)}
          </ul>
        </section>
      ))}
      <p className="mt-10 text-lg"><Link href="/family" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">לימוד הורים וילדים</Link></p>
    </main>
  );
}
