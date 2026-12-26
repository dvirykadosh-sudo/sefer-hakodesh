import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TopHead from "@/components/ui/TopHead";
import PrintButton from "@/components/ui/PrintButton";
import { chapterScene } from "@/components/study/ChapterOpen";
import { PARASHOT } from "@/data/parashot";
import { parashaPack } from "@/lib/briefs";
import { findBook } from "@/lib/catalog";
import ALIYOT from "@/data/aliyot.json";
import { ALIYAH_NAMES } from "@/lib/aliyot";
import { countOf } from "@/lib/count";
import { MITZVOT } from "@/lib/mitzvot";
import { parashaCount } from "@/lib/parasha-count";
import { toHebrewNumeral } from "@/lib/refs";
import { localBook, plainText } from "@/lib/tanakh-local";

type P = { params: Promise<{ n: string }>; searchParams: Promise<{ v?: string }> };
const of = async (p: P["params"]) => { const n = Number((await p).n); return Number.isInteger(n) && PARASHOT[n - 1] ? { n, p: PARASHOT[n - 1] } : null; };
export async function generateMetadata({ params }: P): Promise<Metadata> { const x = await of(params); return x ? { title: `פרשת ${x.p.he} לשולחן ולכיתה`, description: `חמש שאלות רש״י, דבר תורה לילד, נושא אחד לעומק ומערך שיעור לפרשת ${x.p.he}.` } : { title: "פרשה לא נמצאה" }; }
const VIEWS = [["rashi", "חמש שאלות רש״י"], ["child", "דבר תורה לילד"], ["topic", "נושא אחד"], ["lesson", "מערך שיעור"], ["info", "הפרשה במספרים"]] as const;
export default async function ParashaPage({ params, searchParams }: P) {
  const x = await of(params), k = x && parashaPack(x.n); if (!x || !k) notFound();
  const { n, p } = x, want = (await searchParams).v, v = VIEWS.find(([id]) => id === want)?.[0] ?? "rashi", b = localBook(p.book)!;
  const ali = Object.entries(ALIYOT as Record<string, number[][]>).find(([, l]) => l[0]?.[0] === p.start[0] && l[0]?.[1] === p.start[1] && l[6]?.[2] === p.end[0] && l[6]?.[3] === p.end[1])?.[1].map(([a, f, z, t]) => { let s = 0; for (let q = a; q <= z; q++) s += (q === z ? t : b[q - 1].length) - (q === a ? f - 1 : 0); return s; }) ?? [];
  const at = (r: string) => { const [c, w] = r.split(":").map(Number); return { href: `/study/${p.book}.${c}.${w}`, he: `${toHebrewNumeral(c)}, ${toHebrewNumeral(w)}`, t: plainText(b[c - 1]?.[w - 1] ?? "") }; };
  const Verse = ({ r }: { r: string }) => { const a = at(r); return <Link href={a.href} className="block border-s-2 border-gold ps-4 font-serif text-xl leading-loose hover:text-accent">{a.t} <span className="font-sans text-base text-muted">{a.he}</span></Link>; };
  const c = parashaCount(p.he), m = MITZVOT.filter((q) => q.b === p.book && q.c && q.v && (q.c > p.start[0] || (q.c === p.start[0] && q.v >= p.start[1])) && (q.c < p.end[0] || (q.c === p.end[0] && q.v <= p.end[1]))).length;
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <TopHead t={`פרשת ${p.he}`} d={[c && countOf(c.verses, "פסוקים"), m ? `${m === 1 ? "מצווה אחת" : `${m} מצוות`}` : "", "לשולחן, לילדים ולכיתה."].filter(Boolean).join(", ")} scene={chapterScene(findBook(p.book) ?? undefined, p.end[0])} up={{ href: "/week", label: "פרשת השבוע" }} />
      <nav aria-label="מה פותחים" className="no-print mt-8 flex flex-wrap gap-2">{VIEWS.map(([id, t]) => <Link key={id} href={`/parasha/${n}?v=${id}`} scroll={false} aria-current={v === id ? "page" : undefined} className="press inline-flex min-h-12 items-center rounded-lg border border-line px-5 text-lg hover:border-accent aria-[current]:border-accent aria-[current]:bg-accent aria-[current]:text-bg">{t}</Link>)}</nav>
      <div className="mt-10" data-pack={v}>
        {v === "info" && c && <div className="art-info"><h2 className="font-serif text-4xl font-bold">פרשת {p.he} במבט אחד</h2><dl>{([["פסוקים", c.verses], ["מילים", c.words], ["מצוות", m], ["פרקים", p.end[0] - p.start[0] + 1]] as const).filter(([, x]) => x).map(([a, x]) => <div key={a}><dt>{a}</dt><dd>{x.toLocaleString("he-IL")}</dd></div>)}</dl>{ali.length > 0 && <section><h3 className="mb-3 font-serif text-2xl font-bold">כמה פסוקים בכל עלייה</h3><ol className="art-bars">{ali.map((x, i) => <li key={ALIYAH_NAMES[i]}><span>{ALIYAH_NAMES[i]}</span><i style={{ width: `${(x / Math.max(...ali)) * 100}%` }} aria-hidden /><b>{x}</b></li>)}</ol></section>}<section className="grid gap-6 sm:grid-cols-2">{([["הפסוק הארוך", c.long], ["הפסוק הקצר", c.short]] as const).map(([a, x]) => <p key={a} className="text-lg"><b className="block font-serif text-2xl">{a}</b><Link href={`/study/${x.ref}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{x.he}</Link> {x.n} מילים</p>)}</section></div>}
        {v === "rashi" && <ol className="space-y-12">{k.rashi.map((r, i) => <li key={r.r}><h2 className="font-serif text-3xl font-bold leading-snug"><span className="text-gold">{toHebrewNumeral(i + 1)}</span> {r.q}</h2><div className="mt-4"><Verse r={r.r.split(":").slice(0, 2).join(":")} /></div><details className="mt-4" open={false}><summary className="inline-flex min-h-11 cursor-pointer items-center text-lg text-accent underline underline-offset-4">מה עונה רש״י</summary><p className="mt-2 text-xl leading-loose">{r.a}</p></details><p className="mt-3 text-lg text-muted">לשיחה: {r.t}</p></li>)}</ol>}
        {v === "child" && <article className="pr-child"><h2 className="font-serif text-4xl font-bold">{k.child.t}</h2><p className="mt-4">{k.child.open}</p>{k.child.body.map((t) => <p key={t} className="mt-4">{t}</p>)}<p className="mt-4 font-bold">{k.child.end}</p><div className="mt-6"><Verse r={k.child.v} /></div></article>}
        {v === "topic" && <article><h2 className="font-serif text-4xl font-bold">{k.topic.t}</h2><p className="mt-4 text-xl leading-loose">{k.topic.x}</p><div className="mt-8 space-y-6">{k.topic.v.map((r) => <Verse key={r} r={r} />)}</div></article>}
        {v === "lesson" && <article className="space-y-8 text-xl leading-relaxed">{[["מטרת השיעור", k.lesson.goal], ["פתיחה", k.lesson.hook]].map(([h, t]) => <section key={h}><h2 className="font-serif text-3xl font-bold">{h}</h2><p className="mt-2">{t}</p></section>)}<section><h2 className="font-serif text-3xl font-bold">לומדים בפנים</h2><ol className="mt-3 space-y-7">{k.lesson.text.map((t) => <li key={t.v + t.q}><Verse r={t.v} /><p className="mt-2 font-semibold">{t.q}</p></li>)}</ol></section>{[["פעילות", k.lesson.act], ["לסיום", k.lesson.close], ["לבית", k.lesson.home]].map(([h, t]) => <section key={h}><h2 className="font-serif text-3xl font-bold">{h}</h2><p className="mt-2">{t}</p></section>)}</article>}
      </div>
      <div className="no-print mt-12 flex flex-wrap gap-3"><PrintButton /><Link href={`/scroll?p=${n}&a=1`} className="press inline-flex min-h-12 items-center rounded-lg border border-line px-5 text-lg hover:border-accent">הפרשה כמו בספר תורה</Link></div>
      <nav aria-label="פרשות" className="no-print mt-8 flex justify-between gap-4 text-lg">{n > 1 ? <Link className="inline-flex min-h-12 items-center text-accent underline underline-offset-4" href={`/parasha/${n - 1}?v=${v}`}>{PARASHOT[n - 2].he}</Link> : <span />}{n < 54 && <Link className="inline-flex min-h-12 items-center text-accent underline underline-offset-4" href={`/parasha/${n + 1}?v=${v}`}>{PARASHOT[n].he}</Link>}</nav>
      <p className="mt-8 leading-relaxed text-muted">הניסוחים נכתבו לאתר לפי הפסוקים ולפי רש״י. המקור עצמו נפתח בלחיצה על הפסוק.</p>
    </main>
  );
}
