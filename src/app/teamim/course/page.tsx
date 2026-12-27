import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { CheckOne } from "@/components/school/Checklist";
import { teamimCourse } from "@/lib/reading-course";
const description = "שלושה עשר שיעורים, עם שמות הטעמים כמו אצל הספרדים בירושלים, ופסוקי תרגול.";
export const metadata: Metadata = { title: "קורס טעמי המקרא", description, openGraph: { title: "קורס טעמי המקרא", description, images: [ogPage("/teamim/course")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="קורס טעמי המקרא" d={description} scene="scroll-window" up={{ href: "/teamim", label: "טעמי המקרא" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">כאן לומדים את שמות הטעמים, את מקומם ואת סדרם. את הנעימה עצמה אי אפשר ללמוד מן הכתב: שומעים אותה מבעל קורא של הקהילה, וחוזרים אחריו. בכל שיעור הפסוקים בנויים רק מן הטעמים שכבר נלמדו.</p><ol className="mt-8">{teamimCourse().map((l) => <li key={l.n} className="border-t border-line" data-lesson><details open={l.n === 1}><summary className="flex min-h-14 cursor-pointer items-center gap-4 font-serif text-2xl font-bold"><span className="w-8 text-muted">{l.n}</span>{l.t}</summary><div className="pb-8 sm:ps-12"><p className="max-w-2xl text-lg leading-relaxed">{l.x}</p><dl className="mt-4 grid gap-x-10 gap-y-3 sm:grid-cols-2">{l.taam.map((t) => <div key={t.c} className="grid grid-cols-[auto_1fr] items-center gap-x-4"><dt className="font-serif text-4xl leading-loose">{t.e[0][0]}</dt><dd><b>{t.s}</b>{t.s !== t.a && <span className="text-muted">, אצל האשכנזים: {t.a}</span>}<br />{t.k}. {t.x}</dd></div>)}</dl>{l.verses.length > 0 && <h3 className="mt-6 font-bold">פסוקים לתרגול</h3>}{l.verses.map((v) => <div key={v.href} className="mt-3"><ol className="tm">{v.w.map((w, i) => <li key={i} data-stop={w.stop || undefined}><span className="text-source text-3xl">{w.w}</span><small className={w.fresh ? "font-bold text-accent" : ""}>{w.a}</small></li>)}</ol><Link href={v.href} className={LINK}>{v.he}</Link></div>)}<CheckOne id={`teamim-course:${l.n}`} label="סיימתי את השיעור" /></div></details></li>)}</ol></main>;
}
