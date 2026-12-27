"use client";
import Link from "next/link";
import { useState } from "react";
import type { DafQ } from "@/lib/daf-quiz";
const A = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
const am = (a: string) => (a === "a" ? "עמוד א׳" : "עמוד ב׳");
/** חמש שאלות על הדף: שאלות כתובות עם תשובה נפתחת, או "מי אמר" מלשון הגמרא */
export default function DafReview({ base, written, quiz }: { base: string; written: [string, string, string][] | null; quiz: DafQ[] }) {
  const [ans, setAns] = useState<Record<number, string>>({}), done = Object.keys(ans).length, ok = quiz.filter((q, i) => ans[i] === q.right).length;
  if (written) return <ol className="mt-4 divide-y divide-line" data-daf-q="written">{written.map(([q, a, p], i) => <li key={q}><details className="py-3"><summary className="min-h-11 cursor-pointer py-2 text-xl font-semibold">{i + 1}. {q}</summary><p className="mt-1 text-lg leading-relaxed">{a}</p><Link href={`/study/${base}${p}`} className={A}>{am(p)}</Link></details></li>)}</ol>;
  return <div data-daf-q="quiz"><p className="mt-1 text-muted">מי אמר? המשפטים נחתכו מלשון הגמרא.</p><ol className="mt-4 space-y-8">{quiz.map((q, i) => <li key={q.quote}><p className="font-serif text-2xl leading-relaxed">״{q.quote}״</p>
    <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={`תשובות לשאלה ${i + 1}`}>{q.options.map((o) => <button key={o} type="button" disabled={!!ans[i]} onClick={() => setAns({ ...ans, [i]: o })} className={`press min-h-11 rounded-lg border px-4 ${ans[i] && o === q.right ? "border-accent bg-accent font-bold text-bg" : "border-line"}`}>{o}</button>)}</div>
    {ans[i] && <p role="status" className="mt-2">{ans[i] === q.right ? "נכון." : `התשובה: ${q.right}.`} <Link href={`/study/${base}${q.amud}.${q.n}`} className={A}>למקום ב{am(q.amud)}</Link></p>}</li>)}</ol>{done === quiz.length && done > 0 && <p className="mt-6 text-xl font-bold" role="status">{ok} מתוך {quiz.length}</p>}</div>;
}
