import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageScene, { MACHZOR_SCENE } from "@/components/ui/PageScene";
import BookCover from "@/components/ui/BookCover";
import OfflineBookButton from "@/components/pwa/OfflineBookButton";
import { MACHZORIM, getMachzor } from "@/lib/machzor-books";

type Props = { params: Promise<{ id: string }> };
export const generateStaticParams = () => MACHZORIM.map((b) => ({ id: b.id }));
export const dynamicParams = false;
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = getMachzor((await params).id);
  return b ? { openGraph: { images: [ogPage("/machzor")] }, title: `${b.he}, נוסח עדות המזרח`, description: b.about } : {};
}

export default async function MachzorPage({ params }: Props) {
  const b = getMachzor((await params).id);
  if (!b) notFound();
  const yomTov = ["rosh-hashana", "yom-kippur", "shalosh-regalim"].includes(b.id);
  const one = b.services.length === 1;
  const row = ([href, he, n]: readonly [string, string, number]) => (
    <li key={href} className="border-b border-line"><Link href={href} className="flex min-h-16 items-center justify-between gap-4 hover:text-accent"><span className="font-serif text-2xl font-bold">{he}</span>{n > 1 && <span className="shrink-0 text-sm text-muted">{n} חלקים</span>}</Link></li>
  );
  const groups = [...new Set(b.services.flatMap((s) => s.g ?? []))];
  const link = (s: (typeof b.services)[number]) => [`/machzor/${b.id}/${s.id}`, s.he, s.parts.length] as const;
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      {MACHZOR_SCENE[b.id] && <PageScene name={MACHZOR_SCENE[b.id]} />}
      <Breadcrumbs items={[{ href: "/siddur", label: "סידור" }, { href: "/machzor", label: "מחזור" }, { label: b.he }]} />
      <div className="mt-3 flex items-center gap-6 sm:gap-10">
        <BookCover en={b.cover} he={b.he} corpus="MACHSHAVA" group="נוסח עדות המזרח" size="large" className="!w-28 shrink-0 sm:!w-48" />
        <div>
          <h1 className="text-balance font-serif text-4xl font-bold sm:text-6xl">{b.he}</h1>
          <p className="mt-3 text-lg leading-relaxed text-muted sm:text-xl">{b.about}</p>
        </div>
      </div>
      {yomTov && <p className="mt-8 border-s-2 border-gold ps-5 text-lg leading-relaxed">ביום טוב, ביום הכיפורים ובשבת אין משתמשים בטלפון. הדפים כאן נועדו ללימוד ולהכנה לפני החג, ואפשר להדפיס כל תפילה. דף מודפס יש בו שמות קדושים, וטעון גניזה.</p>}
      {groups.length > 0 ? (
        <>
          <nav aria-label="החגים" className="mt-8 flex flex-wrap gap-2">{groups.map((g, i) => <a key={g} href={`#g${i + 1}`} className="press flex min-h-11 items-center rounded-lg border border-line px-4 font-semibold hover:border-accent">{g}</a>)}</nav>
          {groups.map((g, i) => <section key={g} id={`g${i + 1}`} className="scroll-mt-24 pt-12"><h2 className="font-serif text-4xl font-bold">{g}</h2><ol className="mt-3 border-t border-line">{b.services.filter((s) => s.g === g).map((s) => row(link(s)))}</ol></section>)}
        </>
      ) : (
        <ol className="mt-8">{(one ? b.services[0].parts.map(([, he], i) => [`/machzor/${b.id}/${b.services[0].id}#p${i + 1}`, he, 0] as const) : b.services.map(link)).map(row)}</ol>
      )}
      {b.id === "shalosh-regalim" && <p className="mt-8 text-lg leading-relaxed text-muted">בחול המועד מתפללים <Link href="/siddur/weekday-shacharit" className="text-accent underline underline-offset-4">תפילת חול מהסידור</Link>, שמסמן את התוספות של אותו יום.</p>}
      <p className="mt-10"><OfflineBookButton bookHe={b.he} pages={[[`/machzor/${b.id}`, b.he], ...b.services.map((s): [string, string] => [`/machzor/${b.id}/${s.id}`, `${b.he}: ${s.g ? `${s.g}, ` : ""}${s.he}`])]} /></p>
    </main>
  );
}
