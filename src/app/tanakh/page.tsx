import type { Metadata } from "next";
import TanakhPicker from "@/components/sifrei/TanakhPicker";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageScene from "@/components/ui/PageScene";
import { ogPage } from "@/lib/og";
import { chapterList, getBook, getIndex, hebNum } from "@/lib/sifrei";

const title = "תנ״ך לפי ספר ופרק", description = "כל 39 ספרי התנ״ך: בוחרים ספר ופרק, וקוראים את הפסוקים עם המפרשים או את מאמרי העיון. בתורה אפשר גם לפי פרשה.";
export const metadata: Metadata = { title, description, openGraph: { title, description, images: [ogPage("/sifrei")] } };

export default function TanakhPage() {
  const sections = (getIndex()?.sections ?? []).map((s) => ({
    id: s.id, he: s.he,
    books: s.books.map((b) => ({ code: b.code, he: b.he, en: b.en, chapters: chapterList(getBook(b.code)!).map((c): [number, string] => [c, hebNum(c)]), parashot: (b.parashot ?? []).map((p): [string, string, string] => [p.id, p.he, p.from.join(".")]) })),
  }));
  const n = sections.flatMap((s) => s.books).reduce((a, b) => a + b.chapters.length, 0);
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <PageScene name="library" y="45%" />
      <Breadcrumbs items={[{ href: "/sifrei", label: "ספרי הקודש" }, { label: title }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">{title}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{n} פרקים ב-39 ספרים. בוחרים ספר, ואז פרק. בחמשת החומשים אפשר לבחור גם לפי פרשה.</p>
      <TanakhPicker sections={sections} />
    </main>
  );
}
