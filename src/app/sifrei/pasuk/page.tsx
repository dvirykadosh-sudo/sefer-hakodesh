import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { getIndex } from "@/lib/sifrei";
import { bookMeta, essayHref, essaysOnVerse, unitTitle, verseLink } from "@/lib/sifrei-enrich";

export const metadata: Metadata = { openGraph: { images: [ogPage("/sifrei/pasuk")] }, title: "מאמרים על פסוק" };
type Props = { searchParams: Promise<{ ref?: string; b?: string; c?: string; v?: string }> };

/** כל המאמרים, מכל הספרים, שמצטטים פסוק אחד */
export default async function PasukPage({ searchParams }: Props) {
  const sp = await searchParams;
  const m = /^([a-z]{2})\.(\d{1,3})\.(\d{1,3})$/.exec(sp.ref ?? `${sp.b}.${sp.c}.${sp.v}`);
  const v = m && verseLink(m[0]);
  if (!m || !v) return <Picker missed={!!(sp.ref || sp.b)} />;
  const list = essaysOnVerse(m[1], Number(m[2]), Number(m[3]));
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/sifrei", label: "ספרי הקודש" }, { label: v.label }]} />
      <h1 className="mt-3 font-serif text-5xl font-bold sm:text-6xl">{v.label}</h1>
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

/** בלי פסוק בכתובת: בחירת ספר, פרק ופסוק */
function Picker({ missed }: { missed: boolean }) {
  const field = "min-h-12 w-full rounded-lg border border-line bg-surface px-3 text-lg";
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/sifrei", label: "ספרי הקודש" }, { label: "מאמרים על פסוק" }]} />
      <h1 className="mt-3 font-serif text-5xl font-bold sm:text-6xl">מאמרים על פסוק</h1>
      <p className="mt-3 max-w-2xl text-xl leading-relaxed text-muted">בחרו פסוק, ותקבלו את כל המאמרים שמביאים אותו, מכל ספרי התנ״ך.</p>
      {missed && <p role="alert" className="mt-4 font-semibold text-gold">לא מצאנו פסוק כזה. בדקו את הפרק ואת הפסוק.</p>}
      <form action="/sifrei/pasuk" className="mt-8 grid items-end gap-4 sm:grid-cols-[2fr_1fr_1fr_auto]">
        <label className="block"><span className="mb-1 block text-sm text-muted">ספר</span>
          <select name="b" className={field}>
            {getIndex()?.sections.map((s) => <optgroup key={s.id} label={s.he}>{s.books.map((b) => <option key={b.code} value={b.code}>{b.he}</option>)}</optgroup>)}
          </select>
        </label>
        <label className="block"><span className="mb-1 block text-sm text-muted">פרק</span><input name="c" type="number" min={1} max={150} required defaultValue={1} className={field} /></label>
        <label className="block"><span className="mb-1 block text-sm text-muted">פסוק</span><input name="v" type="number" min={1} max={176} required defaultValue={1} className={field} /></label>
        <button className="press min-h-12 rounded-lg bg-accent px-7 text-lg font-bold text-bg">חיפוש</button>
      </form>
      <h2 className="mt-12 font-serif text-2xl font-bold">פסוקים להתחיל מהם</h2>
      <ul className="mt-3 border-t border-line">
        {["gn.1.1", "lv.19.18", "dt.6.4", "ps.23.1", "mi.6.8"].map((r) => {
          const v = verseLink(r);
          const [c, ch, n] = r.split(".");
          const count = essaysOnVerse(c, Number(ch), Number(n)).length;
          return v && count > 0 && (
            <li key={r} className="border-b border-line">
              <Link href={`/sifrei/pasuk?ref=${r}`} className="group flex items-baseline justify-between gap-4 py-4">
                <span className="font-serif text-xl font-bold group-hover:text-accent">{v.label}</span>
                <span className="text-muted">{count === 1 ? "מאמר אחד" : `${count} מאמרים`}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
