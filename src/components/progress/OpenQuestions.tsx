"use client";

import Link from "next/link";
import { openQuestions, studyLogStore } from "@/lib/study-log";
import { studyHref } from "@/lib/refs";

/** תזכורת בדף האישי: השאלות שמחכות הכי הרבה זמן */
export default function OpenQuestions() {
  const l = openQuestions(studyLogStore.use());
  if (!l.length) return null;
  return (
    <section className="mb-6 rounded-3xl border-2 border-gold bg-surface p-5" data-open-questions>
      <h2 className="font-serif text-2xl font-bold">{l.length === 1 ? "שאלה אחת מחכה לתשובה" : `${l.length} שאלות מחכות לתשובה`}</h2>
      <ul className="mt-2 divide-y divide-line">{l.slice(0, 3).map((e) => <li key={e.id} className="py-3 text-lg">{e.ask} {e.ref && <Link href={studyHref(e.ref)} className="text-accent underline underline-offset-4">{e.he ?? "למקום"}</Link>}</li>)}</ul>
      <Link href="/timer#oq" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">לכתיבת תשובה</Link>
    </section>
  );
}
