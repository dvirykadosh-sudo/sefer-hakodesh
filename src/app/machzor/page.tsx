import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import BookCover from "@/components/ui/BookCover";
import { MACHZORIM } from "@/lib/machzor-books";

export const metadata: Metadata = { title: "מחזור, סליחות וקינות", description: "מחזור לראש השנה וליום הכיפורים, סדר סליחות וסדר תשעה באב בנוסח עדות המזרח, מותאם לטלפון." };

export default function MachzorimPage() {
  const all = [...MACHZORIM.map((b) => ({ href: `/machzor/${b.id}`, he: b.he, about: b.about, cover: b.cover })), { href: "/siddur/prayers-for-three-festivals", he: "תפילות שלוש רגלים", about: "עמידה ומוסף לפסח, לשבועות ולסוכות, מתוך הסידור.", cover: "REGALIM" }, { href: "/texts/haggadah", he: "הגדה של פסח", about: "מקדש ועד נרצה, עם ההוראות לכל שלב.", cover: "HAGGADAH" }];
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/siddur", label: "סידור" }, { label: "מחזור" }]} />
      <h1 className="font-serif text-5xl font-bold sm:text-7xl">מחזור, סליחות וקינות</h1>
      <p className="mt-3 max-w-2xl text-xl leading-relaxed text-muted">נוסח עדות המזרח, לפי סדר התפילות.</p>
      <ul className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2">
        {all.map((b) => (
          <li key={b.href}>
            <Link href={b.href} className="group flex items-center gap-6">
              <BookCover en={b.cover} he={b.he} corpus="MACHSHAVA" group="נוסח עדות המזרח" size="large" className="!w-28 shrink-0 sm:!w-36" />
              <span><b className="font-serif text-3xl group-hover:text-accent">{b.he}</b><span className="mt-2 block text-lg leading-relaxed text-muted">{b.about}</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
