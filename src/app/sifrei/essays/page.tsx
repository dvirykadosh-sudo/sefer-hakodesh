import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageScene from "@/components/ui/PageScene";
import { THEME_SCENE } from "@/data/scenes-list";
import { getIndex, stripNikud } from "@/lib/sifrei";
import { bookMeta, essayHref, getEssays, unitTitle } from "@/lib/sifrei-enrich";

export const metadata: Metadata = { openGraph: { images: [ogPage("/sifrei/essays")] }, title: "מפתח המאמרים", description: "כל המאמרים בספרי הקודש לפי נושא, ספר ומילה בכותרת." };
type Props = { searchParams: Promise<{ theme?: string; book?: string; q?: string; page?: string }> };
const PER = 60;

export default async function EssaysPage({ searchParams }: Props) {
  const sp = await searchParams;
  const { essays, themes } = getEssays();
  const theme = sp.theme && themes[sp.theme] ? sp.theme : "";
  const book = sp.book && bookMeta(sp.book) ? sp.book : "";
  const q = stripNikud((sp.q ?? "").slice(0, 60)).trim();
  const list = essays.filter((e) => (!theme || e.th === theme) && (!book || e.c === book) && (!q || stripNikud(`${e.t} ${e.m}`).includes(q)));
  // חמישה מאמרים מספרים שונים, הארוכים שבנושא, פותחים את הגיליון
  const keys = (themes[theme] ?? "").split(" ").map((w) => stripNikud(w).replace(/^ו(?=.{3})/, ""));
  const issue = [...list].filter((e) => e.m && keys.some((w) => stripNikud(`${e.t} ${e.m}`).includes(w))).sort((a, b) => b.w - a.w).filter((e, i, l) => l.findIndex((x) => x.c === e.c) === i).slice(0, 5);
  const pages = Math.max(1, Math.ceil(list.length / PER));
  const page = Math.min(pages, Math.max(1, Number(sp.page) || 1));
  const href = (p: Record<string, string | number>) => `/sifrei/essays?${new URLSearchParams(Object.entries({ theme, book, q: sp.q ?? "", ...p }).filter(([, v]) => v !== "").map(([k, v]) => [k, String(v)]))}`;
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      {THEME_SCENE[theme] && <PageScene name={THEME_SCENE[theme]} />}
      <Breadcrumbs items={[{ href: "/sifrei", label: "ספרי הקודש" }, { label: "מפתח המאמרים" }]} />
      <h1 className="mt-3 font-serif text-5xl font-bold sm:text-6xl">{theme ? themes[theme] : "מפתח המאמרים"}</h1>
      <p className="mt-2 text-muted" role="status">{list.length.toLocaleString("he-IL")} מאמרים{book ? ` בספר ${bookMeta(book)?.he}` : ""}{theme ? ". השיוך לנושא נעשה לפי מילות המפתח שבמאמר." : ""}</p>
      <form className="mt-6 flex flex-wrap items-end gap-3" role="search">
        <label className="grid min-w-52 flex-1 gap-1 text-sm">מילה בכותרת או במסר<input name="q" type="search" defaultValue={sp.q ?? ""} className="min-h-11 rounded-lg border px-3 text-base" /></label>
        <label className="grid gap-1 text-sm">נושא<select name="theme" defaultValue={theme} className="min-h-11 rounded-lg border px-3 text-base"><option value="">כל הנושאים</option>{Object.entries(themes).map(([id, he]) => <option key={id} value={id}>{he}</option>)}</select></label>
        <label className="grid gap-1 text-sm">ספר<select name="book" defaultValue={book} className="min-h-11 rounded-lg border px-3 text-base"><option value="">כל הספרים</option>{getIndex()?.sections.map((s) => <optgroup key={s.id} label={s.he}>{s.books.map((b) => <option key={b.code} value={b.code}>{b.he}</option>)}</optgroup>)}</select></label>
        <button className="press min-h-11 rounded-lg bg-accent px-6 font-semibold text-bg">סינון</button>
      </form>
      {theme && !q && !book && page === 1 && list.length > 6 && <section className="art-issue" aria-label="פותחים את הגיליון">{issue.map((e, i) => <Link key={e.c + e.u + e.i} href={essayHref(e)} data-lead={!i || undefined}><small>{bookMeta(e.c)?.he}, {unitTitle(e.c, e.u)}</small><b>{e.t}</b><span>{e.m}</span></Link>)}</section>}
      <ul className="mt-8 border-t border-line">
        {list.slice((page - 1) * PER, page * PER).map((e) => (
          <li key={`${e.c}${e.u}${e.i}`} className="cv-auto border-b border-line">
            <Link href={essayHref(e)} prefetch={false} className="group block py-4">
              <span className="text-sm text-muted">{bookMeta(e.c)?.he}, {unitTitle(e.c, e.u)}</span>
              <span className="block font-serif text-xl font-bold group-hover:text-accent">{e.t}</span>
              {e.m && <span className="mt-1 line-clamp-2 block leading-relaxed text-muted">{e.m}</span>}
            </Link>
          </li>
        ))}
      </ul>
      {!list.length && <p className="py-10 text-center text-muted">אין מאמרים שמתאימים לסינון הזה. נסו מילה קצרה יותר או נושא אחר.</p>}
      {pages > 1 && (
        <nav aria-label="דפים" className="mt-8 flex items-center justify-center gap-6">
          {page > 1 ? <Link href={href({ page: page - 1 })} className="py-2 font-semibold text-accent">→ הקודם</Link> : null}
          <span className="text-muted">דף {page} מתוך {pages}</span>
          {page < pages ? <Link href={href({ page: page + 1 })} className="py-2 font-semibold text-accent">הבא ←</Link> : null}
        </nav>
      )}
    </main>
  );
}
