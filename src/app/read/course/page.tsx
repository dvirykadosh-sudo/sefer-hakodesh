import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { CheckOne } from "@/components/school/Checklist";
import { readingCourse } from "@/lib/reading-course";
const description = "מאות ראשונה ועד שמע ישראל. בכל שיעור כמה סימנים חדשים, ומילים מן התורה ומתהילים שאפשר כבר לקרוא.";
export const metadata: Metadata = { title: "לקרוא עברית בשלושים שיעורים", description, openGraph: { title: "לקרוא עברית בשלושים שיעורים", description, images: [ogPage("/read/course")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="לקרוא עברית בשלושים שיעורים" d={description} scene="study-room" up={{ href: "/read", label: "לומדים לקרוא" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">שיעור ביום, כעשר דקות. ההסברים כתובים למי שמכיר אותיות לועזיות, והמילים נבחרו כך שאין בהן שום סימן שעוד לא נלמד. טוב לשבת ליד מישהו שקורא היטב, שישמע ויתקן.</p><ol className="mt-8">{readingCourse().map((l) => <li key={l.n} className="border-t border-line" data-lesson><details open={l.n === 1}><summary className="flex min-h-14 cursor-pointer items-center gap-4 font-serif text-2xl font-bold"><span className="w-8 text-muted">{l.n}</span>{l.t}</summary><div className="pb-8 sm:ps-12"><p className="max-w-2xl text-lg leading-relaxed">{l.x}</p>{l.fresh.length > 0 && <p className="mt-4 flex flex-wrap items-baseline gap-x-6 font-serif text-5xl font-bold text-accent">{l.fresh.map((f) => <span key={f} className={f.length > 1 ? "text-2xl" : ""}>{f}</span>)}</p>}{l.syl.length > 0 && <><h3 className="mt-5 font-bold">הברות</h3><p className="flex flex-wrap gap-x-7 gap-y-2 font-serif text-4xl leading-loose">{l.syl.map((s) => <span key={s}>{s}</span>)}</p></>}{l.words.length > 0 && <><h3 className="mt-5 font-bold">מילים</h3><p className="flex flex-wrap gap-x-8 gap-y-1 font-serif text-3xl leading-loose">{l.words.map((w) => <span key={w}>{w}</span>)}</p></>}{l.verses.length > 0 && <div className="mt-5 max-w-2xl font-serif text-3xl leading-loose">{l.verses.map((v) => <p key={v.t}>{v.t}</p>)}<p className="font-sans text-base text-muted">{l.verses[0].he}</p></div>}<CheckOne id={`read-course:${l.n}`} label="סיימתי את השיעור" /></div></details></li>)}</ol><p className="mt-8"><Link href="/read" className={LINK}>לתרגול עם קול והקלטה</Link></p></main>;
}
