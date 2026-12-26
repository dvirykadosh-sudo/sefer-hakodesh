import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { KID, parashot } from "@/lib/alon";
import { bareWord, distractors, isChoice, rng, shuffle, softName } from "@/lib/puzzles";
import { quizData } from "@/lib/quiz-data";

export const dynamic = "force-dynamic";
const description = "מבחן מוכן להדפסה על חומש שלם, עם ניקוד ודף תשובות למורה.";
export const metadata: Metadata = { title: "מבחן על חומש", description, openGraph: { title: "מבחן על חומש", description, images: [ogPage("/teach/exam")] } };
const LETTERS = ["א", "ב", "ג", "ד"];

export default async function ExamPage({ searchParams }: { searchParams: Promise<{ b?: string; n?: string }> }) {
  const sp = await searchParams, all = parashot(), books = [...new Set(all.map((p) => p.book))];
  const bi = Math.min(books.length - 1, Math.max(0, Number.parseInt(sp.b ?? "0", 10) || 0)), n = Math.min(99, Math.max(0, Number.parseInt(sp.n ?? "0", 10) || 0));
  const list = all.filter((p) => p.book === books[bi]), r = rng(`exam${bi}.${n}`), { facts } = quizData();
  const mine = shuffle(facts.filter((f) => list.some((p) => p.he === f[2])), r);
  const four = (a: string, from: string[]) => shuffle([a, ...shuffle(from.filter((x) => x !== a), r).slice(0, 3)], r);
  const known = mine.filter((f) => isChoice(f[0], f[1])).slice(0, 5).map((f) => ({ q: `${f[0]} (פרשת ${f[2]})`, src: f[0], v: "", a: f[1], o: four(f[1], distractors(f[0], f[1], facts)) }));
  // פסוק ששם הפרשה כתוב בו מגלה את התשובה
  const verses = shuffle(list, r).map((p) => ({ p, v: softName(String(KID[p.id].v[3])) })).filter(({ p, v }) => !bareWord(v).includes(bareWord(p.he))).slice(0, 10 - known.length).map(({ p, v }) => ({ q: "באיזו פרשה כתוב הפסוק?", src: v, v, a: p.he, o: four(p.he, list.map((x) => x.he)) }));
  const choice = [...known, ...verses];
  const open = mine.filter((f) => !known.some((k) => k.src === f[0])).slice(0, 5);
  const think = shuffle(list, r).slice(0, 2).map((p) => ({ he: p.he, q: KID[p.id].d }));
  const title = `מבחן על ספר ${books[bi]}`;
  return (
    <main className="mx-auto max-w-4xl px-4 py-8" id="teach">
      <div className="no-print">
        <Breadcrumbs items={[{ href: "/teach", label: "למורים" }, { label: "מבחן" }]} />
        <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">מבחן על חומש</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">עשר שאלות לבחירה, חמש שאלות בכתב ושאלת מחשבה. בסוף דף תשובות למורה.</p>
        <nav aria-label="בחירת חומש" className="mt-6 flex flex-wrap gap-2">{books.map((b, i) => <Link key={b} href={`/teach/exam?b=${i}`} aria-current={i === bi ? "page" : undefined} className={`press inline-flex min-h-12 items-center rounded-lg border px-5 font-semibold ${i === bi ? "border-accent bg-accent text-bg" : "border-line hover:border-accent"}`}>{b}</Link>)}</nav>
        <div className="mt-4 flex flex-wrap gap-3"><PrintButton label="הדפסת המבחן והתשובות" /><Link href={`/teach/exam?b=${bi}&n=${n + 1}`} scroll={false} className="press inline-flex min-h-12 items-center rounded-lg border border-line px-6 font-semibold hover:border-accent" data-exam-next>שאלות אחרות</Link></div>
      </div>
      <article className="ws" data-exam>
        <div className="ws-head"><h2>{title}</h2><p>שם: <u /> כיתה: <u /></p></div>
        <section><h3>בחרו את התשובה הנכונה (5 נקודות לשאלה)</h3><ol>{choice.map((c) => <li key={c.src}>{c.q}{c.v && <q className="block font-bold">{c.v}</q>}<p className="ex-o">{c.o.map((o, i) => <span key={o}><b>{LETTERS[i]}.</b> {o}</span>)}</p></li>)}</ol></section>
        <section><h3>ענו בקצרה (6 נקודות לשאלה)</h3><ol>{open.map(([q, , p]) => <li key={q}>{q} (פרשת {p})<p className="ex-line" /></li>)}</ol></section>
        <section className="ex-think"><h3>בחרו שאלה אחת וענו עליה בפירוט (20 נקודות)</h3><ol>{think.map((t) => <li key={t.he}>{t.q}</li>)}</ol>{Array.from({ length: 14 }, (_, i) => <p key={i} className="ex-line" />)}</section>
      </article>
      <article className="ws ws-key" data-exam-key>
        <div className="ws-head"><h2>תשובות למורה: {title}</h2></div>
        <section><h3>שאלות לבחירה</h3><ol>{choice.map((c) => <li key={c.src}>{LETTERS[c.o.indexOf(c.a)]}. {c.a}</li>)}</ol></section>
        <section><h3>שאלות ידע</h3><ol>{open.map(([q, a, p]) => <li key={q}>{a}</li>)}</ol></section>
        <section><h3>שאלת מחשבה</h3><p>אין תשובה אחת. בודקים שהתלמיד כתב עמדה ברורה, הביא ראיה מהפרשה והתייחס גם לדעה אחרת.</p></section>
      </article>
    </main>
  );
}
