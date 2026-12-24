import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { bookMeta, essayHref, essaysOnVerse, unitTitle, verseLink } from "@/lib/sifrei-enrich";

export const metadata: Metadata = { title: "מאמרים על פסוק" };
type Props = { searchParams: Promise<{ ref?: string }> };

/** כל המאמרים, מכל הספרים, שמצטטים פסוק אחד */
export default async function PasukPage({ searchParams }: Props) {
  const m = /^([a-z]{2})\.(\d{1,3})\.(\d{1,3})$/.exec((await searchParams).ref ?? "");
  const v = m && verseLink(m[0]);
  if (!m || !v) notFound();
  const list = essaysOnVerse(m[1], Number(m[2]), Number(m[3]));
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/sifrei", label: "ספרי הקודש" }, { label: v.label }]} />
      <h1 className="font-serif text-5xl font-bold">{v.label}</h1>
      <p className="mt-2 text-muted">{list.length === 0 ? "עוד לא זוהו מאמרים שמצטטים" : list.length === 1 ? "מאמר אחד מצטט" : `${list.length} מאמרים מצטטים`} את הפסוק הזה. <Link href={v.href} className="font-semibold text-accent underline underline-offset-4">הפסוק עם המפרשים</Link></p>
      <ul className="mt-8 border-t border-line">
        {list.map((e) => (
          <li key={`${e.c}${e.u}${e.i}`} className="border-b border-line">
            <Link href={essayHref(e)} className="group block py-4">
              <span className="text-sm text-muted">{bookMeta(e.c)?.he}, {unitTitle(e.c, e.u)}</span>
              <span className="block font-serif text-xl font-bold group-hover:text-accent">{e.t}</span>
              {e.m && <span className="mt-1 line-clamp-2 block leading-relaxed text-muted">{e.m}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
