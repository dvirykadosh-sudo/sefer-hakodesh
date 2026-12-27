"use client";
import Link from "next/link";
import { createLocalStore } from "@/lib/local-store";
import { studyHref } from "@/lib/refs";
import { toast } from "@/lib/toast";
/** חיפוש שנשמר כנושא לימוד: רשימת מקורות קבועה, ומה כבר נלמד. נשמר במכשיר */
export interface StudyTopic { q: string; items: { ref: string; he: string }[]; done: string[] }
export const studyTopics = createLocalStore<StudyTopic[]>("sefer:study-topics", [], (raw) => (Array.isArray(raw) ? (raw as StudyTopic[]).filter((t) => t?.q && Array.isArray(t.items) && Array.isArray(t.done)).slice(0, 12) : []));
export function SaveTopic({ q, items }: { q: string; items: StudyTopic["items"] }) {
  const on = studyTopics.use().some((t) => t.q === q);
  return (
    <button type="button" aria-pressed={on} disabled={!items.length} data-save-topic className={`ms-2 min-h-8 rounded-lg border px-2 py-0.5 text-xs ${on ? "border-accent bg-accent-soft font-semibold text-ink" : "border-line hover:border-accent"}`}
      onClick={() => { studyTopics.set((l) => (on ? l.filter((t) => t.q !== q) : [{ q, items: items.slice(0, 30), done: [] }, ...l].slice(0, 12))); toast(on ? "הנושא הוסר" : "נשמר כנושא לימוד. הוא מחכה בעמוד החיפוש"); }}>
      {on ? "נושא לימוד קבוע" : "ללמוד כנושא קבוע"}
    </button>
  );
}
export function StudyTopicList() {
  const l = studyTopics.use();
  if (!l.length) return null;
  const flip = (q: string, ref: string) => studyTopics.set((x) => x.map((t) => (t.q === q ? { ...t, done: t.done.includes(ref) ? t.done.filter((r) => r !== ref) : [...t.done, ref] } : t)));
  return (
    <section data-study-topics>
      <h2 className="font-serif text-3xl font-bold">נושאי הלימוד שלי</h2>
      {l.map((t) => { const next = t.items.find((i) => !t.done.includes(i.ref)); return (
        <div key={t.q} className="border-b border-line py-5">
          <h3 className="font-serif text-2xl font-bold">{t.q}</h3>
          <p className="mt-1 text-muted">{t.done.length ? `נלמדו ${t.done.length} מתוך ${t.items.length}` : `${t.items.length} מקורות`}</p>
          <progress className="mt-2 h-2 w-full max-w-md accent-[var(--gold)]" max={t.items.length} value={t.done.length} aria-label={`התקדמות בנושא ${t.q}`} />
          <p className="flex flex-wrap items-center gap-x-6">{next ? <Link href={studyHref(next.ref)} className="btn btn-2 mt-3">המקור הבא: {next.he}</Link> : <b className="mt-3">סיימתם את הנושא.</b>}</p>
          <details className="mt-2"><summary className="flex min-h-11 cursor-pointer items-center">כל המקורות</summary>
            <ul>{t.items.map((i) => <li key={i.ref} className="flex min-h-11 items-center gap-3"><input id={`${t.q}-${i.ref}`} type="checkbox" checked={t.done.includes(i.ref)} onChange={() => flip(t.q, i.ref)} className="h-5 w-5 accent-[var(--color-accent)]" aria-label={`למדתי: ${i.he}`} /><Link href={studyHref(i.ref)} className="hover:underline">{i.he}</Link></li>)}</ul>
            <button type="button" className="min-h-11 text-muted underline underline-offset-4" onClick={() => studyTopics.set((x) => x.filter((y) => y.q !== t.q))}>להסיר את הנושא</button></details>
        </div>); })}
    </section>
  );
}
