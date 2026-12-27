import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import DafReview from "@/components/study/DafReview";
import NOTES from "@/data/daf-notes.json";
import { dafQuiz } from "@/lib/daf-quiz";
import MeasureArt from "@/components/study/MeasureArt";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageScene, { SEDER_SCENE } from "@/components/ui/PageScene";
import { parseAmud } from "@/lib/catalog";
import { perekAt, perakimOf } from "@/lib/perakim";
import { ordinal } from "@/lib/ordinal";
import { parseUrlRef, toHebrewNumeral } from "@/lib/refs";
import { getDailyLearning, getPageSegments } from "@/lib/sefaria";
import { SUGYA_LABELS, sugyaOutline } from "@/lib/study-maps";
import { stripHtml } from "@/lib/text-utils";
import { within } from "@/lib/within";

export const dynamic = "force-dynamic";
const description = "הדף של היום: באיזה פרק הוא, איך הוא נפתח, ומה מהלך הסוגיה.";
export const metadata: Metadata = { title: "הדף היומי", description, openGraph: { title: "הדף היומי", description, images: [ogPage("/daf-yomi")] } };

export default async function DafYomiPage() {
  const item = await within(getDailyLearning(), 12_000).then((d) => d.items.find((i) => i.titleEn === "Daf Yomi") ?? null).catch(() => null);
  const p = item?.studyRef ? parseUrlRef(item.studyRef) : null, book = p?.book?.corpus === "BAVLI" ? p.book : null, daf = p ? parseAmud(p.base.split(".")[1] ?? "")?.daf : null;
  if (!book || !daf) return (
    <main className="mx-auto max-w-4xl px-4 py-8"><PageScene name="beit-midrash" /><Breadcrumbs items={[{ label: "הדף היומי" }]} /><h1 className="mt-6 font-serif text-5xl font-bold">הדף היומי</h1>
      <p className="mt-4 text-lg">לא הצלחנו לברר עכשיו מהו הדף של היום.</p><p className="mt-4 flex flex-wrap gap-6 text-lg text-accent underline underline-offset-4"><a href="/daf-yomi">לנסות שוב</a><Link href="/library?corpus=BAVLI">לבחור מסכת</Link></p></main>
  );
  const base = `${book.en.replace(/ /g, "_")}`, a = `${base}.${daf}a`, b = `${base}.${daf}b`;
  const [sa, sb] = await Promise.all([a, b].map((r) => within(getPageSegments(r), 12_000).catch(() => [])));
  const perek = perekAt(book.en, `${daf}a`), next = perakimOf(book.en).filter((x) => x.section === `${daf}b` || (x.section === `${daf}a` && x.segment > 1));
  const last = parseAmud(book.lastDaf ?? "2a")!.daf, pct = Math.round(((daf - 1) / (last - 1)) * 100), steps = sugyaOutline(sa).slice(0, 6), open = stripHtml(sa[0]?.html ?? "").split(/\s+/).slice(0, 26).join(" ");
  const note = (NOTES as unknown as Record<string, { t: string; s: string[]; q: [string, string, string][] }>)[`${base}.${daf}`], quiz = note ? [] : dafQuiz([{ amud: "a", l: sa.map((s) => ({ n: s.n, t: s.html })) }, { amud: "b", l: sb.map((s) => ({ n: s.n, t: s.html })) }]);
  return (
    <main className="mx-auto max-w-4xl px-4 py-8" data-daf-yomi={a}>
      <PageScene name={SEDER_SCENE[book.group] ?? "beit-midrash"} />
      <Breadcrumbs items={[{ href: "/daily", label: "לימוד יומי" }, { label: "הדף היומי" }]} />
      <h1 className="mt-6 font-serif font-bold"><span className="block text-3xl text-gold">הדף היומי</span><span className="block text-6xl sm:text-8xl">{book.he} {toHebrewNumeral(daf)}</span></h1>
      {perek && <p className="mt-4 text-xl text-muted">{ordinal(perek.n)}, ״{perek.he}״{next.length > 0 && `. בדף הזה מתחיל גם פרק ״${next[0].he}״`}</p>}
      <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-line" role="img" aria-label={`דף ${daf} מתוך ${last}`}><div className="h-full" style={{ width: `${pct}%`, background: "linear-gradient(90deg,#8f6212,#ecc963)" }} /></div>
      <p className="mt-2 text-muted">{last === daf ? "הדף האחרון במסכת" : last - daf === 1 ? "נשאר עוד דף אחד במסכת" : `נשארו עוד ${last - daf} דפים במסכת`}</p>
      <p className="mt-8 flex flex-wrap gap-3 text-lg"><Link href={`/study/${a}`} className="press inline-flex min-h-12 items-center rounded-lg bg-accent px-7 font-bold text-bg">ללימוד עמוד א׳</Link><Link href={`/study/${b}`} className="press inline-flex min-h-12 items-center rounded-lg border border-line px-6">עמוד ב׳</Link><Link href={`/study/${a}?view=daf`} className="press inline-flex min-h-12 items-center rounded-lg border border-line px-6">בצורת הדף</Link></p>
      {open && <section className="mt-12"><h2 className="font-serif text-3xl font-bold">כך נפתח הדף</h2><p className="mt-3 border-s-4 border-gold ps-5 font-serif text-2xl leading-loose">{open}…</p></section>}
      {note && <section className="mt-12" data-daf-sum><h2 className="font-serif text-4xl font-bold">הדף בחצי עמוד</h2><p className="mt-1 text-2xl text-gold">{note.t}</p>{note.s.map((x) => <p key={x.slice(0, 30)} className="mt-4 text-lg leading-loose">{x}</p>)}<p className="mt-4 text-muted">סיכום שכתבנו מתוך הגמרא, לחזרה בלבד. רב עוד לא בדק אותו, ואין ללמוד ממנו הלכה.</p></section>}
      {steps.length > 1 && <section className="mt-12"><h2 className="font-serif text-3xl font-bold">מהלך עמוד א׳</h2><p className="mt-1 text-muted">זיהוי אוטומטי לפי מילות הפתיחה.</p><ol className="mt-4 divide-y divide-line">{steps.map((s) => <li key={s.n}><Link href={`/study/${a}.${s.n}`} className="grid gap-1 py-3.5 hover:text-accent sm:grid-cols-[8rem_1fr]"><b className="text-gold">{SUGYA_LABELS[s.kind]}</b><span className="font-serif text-xl">{s.excerpt.split(" ").slice(0, 12).join(" ")}…</span></Link></li>)}</ol></section>}
      {(note || quiz.length > 2) && <section className="mt-12"><h2 className="font-serif text-3xl font-bold">חזרה על הדף</h2><DafReview base={`${base}.${daf}`} written={note?.q ?? null} quiz={quiz} /></section>}
      {[a, b].map((r) => <MeasureArt key={r} urlRef={r} />)}
      {!sa.length && !sb.length && <p className="mt-8 text-muted">הטקסט לא נטען כרגע. אפשר לפתוח את הדף בקישור למעלה.</p>}
    </main>
  );
}
