import { ogPage } from "@/lib/og";
import PageScene from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Olive, { type OliveInfo } from "@/components/world/Olive";
import { olive } from "@/lib/tree-layout";
import { localBook, plainText } from "@/lib/tanakh-local";
import { FAMILIES, personHref, personRef, tree, type Node } from "@/lib/families";

const description = "אילנות יוחסין מהתנ״ך: מאדם עד אברהם, שנים עשר השבטים, משפחת לוי, בית שאול ובית דוד. ליד כל שם הפסוק שלו.";
export const metadata: Metadata = { title: "אילנות יוחסין", description, openGraph: { title: "אילנות יוחסין", description, images: [ogPage("/families")] } };

const INFO: Record<string, OliveInfo> = Object.fromEntries(FAMILIES.flatMap((f) => f.people).flatMap((p) => p.r ? [[p.r.join("."), { href: personHref(p.r), ref: personRef(p.r), v: plainText(localBook(p.r[0])?.[p.r[1] - 1]?.[p.r[2] - 1] ?? "").replace(/[\u0591-\u05af\u05bd]/g, "").replace(/\{[פס]\}/g, "").trim() }]] : []));
/** שושלת של ילד אחד נכתבת ברצף, בלי להזיח כל דור */
function Branch({ n }: { n: Node }) {
  const line: Node[] = [n];
  while (line.at(-1)!.kids.length === 1) line.push(line.at(-1)!.kids[0]);
  const last = line.at(-1)!;
  return (
    <li>
      {line.map((p, i) => (
        <p key={p.he + p.d} className={`fam-p ${i ? "fam-son" : ""}`}>
          {i > 0 && <span className="text-muted">בנו</span>}
          {p.r ? <Link href={personHref(p.r)} className="font-serif text-2xl font-bold hover:text-accent">{p.he}</Link> : <b className="font-serif text-2xl">{p.he}</b>}
          {p.x && <span>{p.x}</span>}
          {p.r && <small className="text-muted">{personRef(p.r)}</small>}
        </p>
      ))}
      {last.kids.length > 0 && <ul>{last.kids.map((k) => <Branch key={k.he + k.d} n={k} />)}</ul>}
    </li>
  );
}

export default function FamiliesPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <PageScene name="olive" y="45%" />
      <div className="no-print"><Breadcrumbs items={[{ label: "אילנות יוחסין" }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">אילנות יוחסין</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">משפחות התנ״ך, דור אחרי דור. אחים מופיעים זה תחת זה, ולפני בן יחיד בשושלת כתוב ״בנו״. לחיצה על שם פותחת את הפסוק.</p>
      <Olive trees={FAMILIES.map(olive)} info={INFO} />
      <h2 className="mt-14 font-serif text-3xl font-bold">כל השמות, ברשימה</h2>
      <nav aria-label="משפחות" className="no-print mt-8 flex flex-wrap gap-x-6">
        {FAMILIES.map((f) => <a key={f.id} href={`#${f.id}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{f.t}</a>)}
      </nav>
      {FAMILIES.map((f) => (
        <section key={f.id} id={f.id} className="mt-16 scroll-mt-24" aria-labelledby={`f-${f.id}`}>
          <h2 id={`f-${f.id}`} className="font-serif text-3xl font-bold sm:text-4xl">{f.t}</h2>
          <p className="mt-1 text-lg text-muted">{f.sub}</p>
          <ul className="fam mt-5">{tree(f.people).map((n) => <Branch key={n.he} n={n} />)}</ul>
        </section>
      ))}
      <div className="no-print mt-12"><PrintButton label="הדפסת האילנות" /></div>
    </main>
  );
}
