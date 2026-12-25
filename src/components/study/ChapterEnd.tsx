import Link from "next/link";
import { type ReactNode } from "react";
import type { Book } from "@/lib/catalog";
import { chapterScene } from "./ChapterOpen";

/** סוף הפרק: סימון הסיום, ואחריו הצצה אל הפרק הבא */
export default function ChapterEnd({ title, stats, done, onDone, onUndo, next, prev, book, extra }: {
  title: string; stats: string; done: boolean; onDone: (el: HTMLElement) => void; onUndo: () => void;
  next?: { href: string; he: string; chapter: number | null; verse?: string | null }; prev?: { href: string; he: string }; book: Book | undefined; extra?: ReactNode;
}) {
  return (
    <section className="ch-end no-print" aria-label={`סוף ${title}`} data-chapter-end>
      <p className="ch-end-t">סוף {title}</p>
      <p className="text-muted">{stats}</p>
      {done ? <p className="mt-4 text-lg" role="status">סיימתם את הפרק. <button type="button" onClick={onUndo} className="min-h-11 text-accent underline underline-offset-4">ביטול</button></p>
        : <button type="button" onClick={(e) => onDone(e.currentTarget)} className="press mt-5 min-h-14 rounded-xl bg-accent px-10 text-xl font-bold text-bg shadow-lg">סיימתי את {title}</button>}
      {extra}
      {next && <Link href={next.href} className="ch-next press" data-chapter-next>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/scenes/${chapterScene(book, next.chapter)}-s.webp`} alt="" loading="lazy" width={800} height={450} />
        <span><small>הפרק הבא</small><b>{next.he}</b>{next.verse && <q>{next.verse}</q>}</span></Link>}
      {prev && <p className="mt-4"><Link href={prev.href} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">חזרה אל {prev.he}</Link></p>}
    </section>
  );
}
