"use client";

import Link from "next/link";
import { entryKey, sifreiReadStore, toggleMark } from "@/lib/sifrei-reading";

/** "המשך קריאה" + רשימת סימניות — מוצג רק למי שכבר קרא */
export default function ContinueReading({ compact = false }: { compact?: boolean }) {
  const { last, marks, pos } = sifreiReadStore.use();
  if (!last && marks.length === 0) return null;
  const pct = last ? pos[entryKey(last)] : undefined;
  return (
    <section className="mt-6" aria-label="המשך קריאה וסימניות" data-continue-reading>
      {last && (
        <Link href={`/sifrei/${last.code}/${last.unit}`} className="press flex items-center gap-4 rounded-2xl border border-accent bg-accent-soft px-5 py-4 transition">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/covers/book-${last.code}-s.webp`} alt="" width={52} height={73} className="shrink-0 rounded-sm shadow-lg" />
          <span className="min-w-0">
          <span className="text-xs font-semibold text-muted">המשך קריאה</span>
          <span className="block font-serif text-2xl font-bold text-accent">{last.bookHe} — {last.title}</span>
          {pct ? <span className="text-sm text-muted">נעצרת ב-{pct}%</span> : null}
          </span>
        </Link>
      )}
      {!compact && marks.length > 0 && (
        <div className="mt-4">
          <h2 className="font-serif text-xl font-bold">הסימניות שלי ({marks.length})</h2>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {marks.map((m) => (
              <li key={entryKey(m)} className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2">
                <Link href={`/sifrei/${m.code}/${m.unit}`} className="min-w-0 flex-1 font-semibold hover:text-accent">
                  <span className="block truncate">{m.bookHe} — {m.title}</span>
                </Link>
                <button type="button" onClick={() => toggleMark(m)} aria-label={`הסר סימנייה: ${m.title}`} className="press rounded-lg px-2 py-1 text-sm text-muted hover:text-accent">✕</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
