"use client";

/** שאלה אחת לפני הקריאה, והתקציר למי שרוצה */
export default function ChapterBrief({ b }: { b: { s: string; q: string } }) {
  return <section className="ch-brief no-print" aria-label="לפני הקריאה" data-brief><p className="ch-q">{b.q}</p><details className="mt-1"><summary className="inline-flex min-h-11 cursor-pointer items-center text-accent underline underline-offset-4">תקציר הפרק</summary><p>{b.s}</p></details></section>;
}
