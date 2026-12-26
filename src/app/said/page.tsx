import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { countOf } from "@/lib/count";
import { whoSaid } from "@/lib/people";

const description = "בוחרים מי דיבר ואל מי, ומקבלים את הפסוקים.";
export const metadata: Metadata = { title: "מי אמר למי", description, openGraph: { title: "מי אמר למי", description, images: [ogPage("/said")] } };
const top = (l: string[]) => [...l.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]);
export default async function SaidPage({ searchParams }: { searchParams: Promise<{ from?: string; to?: string }> }) {
  const q = await searchParams, all = whoSaid(), froms = top(all.map((x) => x.from)), from = froms.some(([n]) => n === q.from) ? q.from! : "";
  const tos = top(all.filter((x) => !from || x.from === from).map((x) => x.to)), to = tos.some(([n]) => n === q.to) ? q.to! : "";
  const hits = all.filter((x) => (!from || x.from === from) && (!to || x.to === to)), pairs = top(all.map((x) => `${x.from}|${x.to}`)).slice(0, 12);
  const S = "mt-1 block min-h-12 w-full rounded-lg border border-line bg-surface px-3 text-lg";
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="מי אמר למי" d={description} scene="two-ways" />
      <form action="/said" className="mt-8 grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]">
        <label className="text-lg">מי דיבר<select name="from" defaultValue={from} className={S}><option value="">כל אחד</option>{froms.map(([n, c]) => <option key={n} value={n}>{n} ({c})</option>)}</select></label>
        <label className="text-lg">אל מי<select name="to" defaultValue={to} className={S}><option value="">כל אחד</option>{(from ? tos : top(all.map((x) => x.to))).map(([n, c]) => <option key={n} value={n}>{n} ({c})</option>)}</select></label>
        <button className="press min-h-12 rounded-lg bg-accent px-7 text-lg font-bold text-bg">חיפוש</button>
      </form>
      {!from && !to ? <><h2 className="mt-12 font-serif text-3xl font-bold">השיחות שחוזרות הכי הרבה</h2><ul className="mt-3 grid gap-x-10 sm:grid-cols-2">{pairs.map(([p, n]) => { const [a, b] = p.split("|"); return <li key={p}><Link href={`/said?from=${encodeURIComponent(a)}&to=${encodeURIComponent(b)}`} className="flex min-h-14 items-center justify-between border-b border-line text-xl hover:text-accent"><span className="font-serif">{a} אל {b}</span><span className="text-muted">{n}</span></Link></li>; })}</ul></>
        : <section className="mt-10" data-said={hits.length}><h2 className="font-serif text-3xl font-bold">{from || "כל הדוברים"} אל {to || "כל השומעים"}</h2><p className="mt-1 text-lg text-muted">{countOf(hits.length, "פסוקים")}{hits.length > 60 && ", מוצגים 60 הראשונים"}</p>
          <ul className="mt-3 divide-y divide-line">{hits.slice(0, 60).map((x, i) => <li key={i}><Link href={`/study/${x.ref}`} className="block py-4 hover:text-accent"><span className="font-serif text-2xl leading-loose">{x.t}</span><span className="mt-1 block text-muted">{x.he}</span></Link></li>)}</ul></section>}
      <p className="mt-10 max-w-3xl leading-relaxed text-muted">מופיעים רק פסוקים שבהם כתובים בפירוש שמות הדובר והשומע. פסוק כמו ״ויאמר אליו״ לא נספר, ולכן הרשימה אינה מלאה.</p>
    </main>
  );
}
