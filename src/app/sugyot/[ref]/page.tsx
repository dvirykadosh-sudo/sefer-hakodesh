import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { notFound } from "next/navigation";
import PrintButton from "@/components/school/PrintButton";
import SugyaWalk from "@/components/sugyot/SugyaWalk";
import sages from "@/data/sages-list.json";
import { STEP, SUGYOT, sugyaSages, sugyaOf, sugyaPlace, sugyaStudy } from "@/lib/sugyot";
import "../sugyot.css";
type Props = { params: Promise<{ ref: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => SUGYOT.map((x) => ({ ref: x.r }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const x = sugyaOf((await params).ref); if (!x) return { title: "הסוגיה לא נמצאה" };
  return { title: x.t, description: x.q, openGraph: { title: x.t, description: x.q, images: [ogPage("/sugyot")] } };
}
export default async function SugyaPage({ params }: Props) {
  const x = sugyaOf((await params).ref); if (!x) notFound();
  const who = sugyaSages(x, sages as Parameters<typeof sugyaSages>[1]);
  const i = SUGYOT.indexOf(x), stops = x.s.map((s, k) => ({ s, k })).filter(({ s, k }) => s[0] === "ק" && x.s[k + 1]), end = x.s[x.s.length - 1][1];
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t={x.t} d={sugyaPlace(x)} up={{ href: "/sugyot", label: "סוגיות יסוד" }} />
      <section className="mt-10 border-y border-line py-8" aria-labelledby="sg-q"><h2 id="sg-q" className="text-lg text-muted">מה השאלה כאן</h2><p className="mt-1 font-serif text-3xl font-bold leading-snug sm:text-4xl">{x.q}</p></section>
      <p className="mt-6 text-lg">מילות המפתח בדף: <span className="font-serif text-2xl">״{x.a}״</span> <Link href={sugyaStudy(x)} className="ms-2 inline-flex min-h-11 items-center text-accent underline underline-offset-4">לקרוא בגמרא</Link></p>
      <SugyaWalk steps={x.s.map(([k, t]) => ({ k, l: STEP[k], x: t }))} />
      {who.length > 0 && <section className="mt-12" data-who><h2 className="font-serif text-3xl font-bold">מי מדבר כאן</h2><ul className="mt-3 border-t border-line">{who.map((w) => <li key={w.he} className="grid gap-x-6 border-b border-line py-3 text-lg sm:grid-cols-[14rem_1fr]"><b className="font-serif text-xl">{w.he}</b><span className="text-muted">{w.role}, {w.gen}{w.place ? `, ${w.place}` : ""}</span></li>)}</ul></section>}
      <details className="mt-14 border-t border-line pt-6 print:break-before-page" data-lesson><summary className="min-h-11 cursor-pointer font-serif text-3xl font-bold">מערך לשיעור</summary>
        <ol className="mt-4 max-w-2xl list-decimal space-y-4 ps-6 text-lg leading-relaxed">
          <li><b>פתיחה, 5 דקות.</b> כותבים על הלוח: {x.q} כל תלמיד עונה במשפט אחד, בלי תגובה של המורה.</li>
          <li><b>קריאה, 15 דקות.</b> קוראים בגמרא את הקטע שבו כתוב ״{x.a}״. מבקשים מהתלמידים לסמן היכן נגמר המקור והיכן מתחיל הדיון.</li>
          <li><b>דיון, 15 דקות.</b> {stops.length ? <>עוצרים לפני כל תשובה ושואלים את הכיתה: <ul className="mt-2 list-disc space-y-1 ps-6">{stops.map(({ s, k }) => <li key={k}>{s[1]}</li>)}</ul></> : <>מחלקים את הכיתה לשתי קבוצות. כל אחת מציגה צד אחד במהלך, ואז מתחלפים.</>}</li>
          <li><b>סיכום, 5 דקות.</b> התלמידים מנסחים בעצמם מה יוצא, ומשווים לניסוח הזה: {end}</li>
          <li><b>לבית.</b> לספר את השאלה למישהו במשפחה, לשמוע מה הוא עונה, ולכתוב מי מן הדעות קרובה לתשובתו.</li>
        </ol></details>
      <div className="no-print mt-8"><PrintButton label="הדפסה" /></div>
      <nav aria-label="סוגיות סמוכות" className="no-print mt-12 flex justify-between gap-6 border-t border-line pt-4 text-lg">{[SUGYOT[i - 1], SUGYOT[i + 1]].map((y, k) => y ? <Link key={y.r} href={`/sugyot/${y.r}`} className="inline-flex min-h-11 items-center text-accent">{y.t}</Link> : <span key={k} />)}</nav>
    </main>
  );
}
