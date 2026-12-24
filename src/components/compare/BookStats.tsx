"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { bookSections } from "@/lib/catalog";
import { heRefFromUrl, makeUrlRef, parseUrlRef } from "@/lib/refs";
import { diffWords, type DiffMode, type VersionSegment } from "@/lib/versions";

interface Part { ref: string; segments: number; changed: number; missing: number; same: number; total: number }

/** השוואת שני הנוסחים לאורך הספר כולו, פרק אחר פרק. רץ רק בלחיצה, שתי בקשות בכל פעם */
export default function BookStats({ urlRef, a, b, mode }: { urlRef: string; a: string; b: string; mode: DiffMode }) {
  const book = parseUrlRef(urlRef)?.book;
  const [parts, setParts] = useState<Part[]>([]);
  const [state, setState] = useState<"idle" | "run" | "done">("idle");
  const [failed, setFailed] = useState(0);
  const stop = useRef(false);
  useEffect(() => () => { stop.current = true; }, []);
  if (!book) return null;
  const sections = bookSections(book);
  const seg = async (ref: string, v: string): Promise<VersionSegment[]> => {
    const r = await fetch(`/api/versions/${encodeURIComponent(ref)}?v=${encodeURIComponent(v)}`);
    if (!r.ok) throw new Error();
    return ((await r.json()) as { segments: VersionSegment[] }).segments;
  };
  const run = async () => {
    stop.current = false;
    setParts([]);
    setFailed(0);
    setState("run");
    let bad = 0;
    for (const s of sections) {
      if (stop.current) break;
      const ref = makeUrlRef(book, s);
      try {
        const [x, y] = await Promise.all([seg(ref, a), seg(ref, b)]);
        const other = new Map(y.map((z) => [z.key, z]));
        const p: Part = { ref, segments: 0, changed: 0, missing: 0, same: 0, total: 0 };
        for (const z of x) {
          p.segments++;
          const o = other.get(z.key);
          other.delete(z.key);
          if (!o) { p.missing++; continue; }
          const d = diffWords(z.html, o.html, mode);
          if (d.changed) p.changed++;
          p.same += d.similarity;
          p.total++;
        }
        p.missing += other.size;
        if (!stop.current) setParts((q) => [...q, p]);
        bad = 0;
      } catch {
        setFailed((n) => n + 1);
        // שלושה כישלונות ברצף: השרת עמוס, עוצרים
        if (++bad >= 3) break;
      }
    }
    setState("done");
  };
  const sum = (k: "segments" | "changed" | "missing" | "same" | "total") => parts.reduce((n, p) => n + p[k], 0);
  const top = [...parts].filter((p) => p.total).sort((x, y) => x.same / x.total - y.same / y.total).slice(0, 10);
  return (
    <section aria-labelledby="book-stats" className="mt-8 rounded-lg border border-line bg-surface p-4" data-book-stats>
      <h2 id="book-stats" className="font-serif text-xl font-bold">ההבדלים בכל {book.he}</h2>
      <p className="mt-1 text-sm text-muted">משווה את נוסח א׳ לנוסח ב׳ ב-{sections.length} פרקים או דפים. זה יכול לקחת כמה דקות.</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {state === "run" ? (
          <button type="button" onClick={() => { stop.current = true; }} className="press rounded-lg border border-line px-4 py-2">עצירה</button>
        ) : (
          <button type="button" onClick={run} className="press rounded-lg bg-accent px-4 py-2 font-semibold text-bg">{state === "done" ? "חישוב מחדש" : "חישוב"}</button>
        )}
        <p role="status">{state !== "idle" && `נבדקו ${parts.length} מתוך ${sections.length}${failed ? `, ${failed} לא נטענו` : ""}`}</p>
      </div>
      {parts.length > 0 && (
        <>
          <p className="mt-3">
            דמיון ממוצע <b>{Math.round((sum("same") / Math.max(1, sum("total"))) * 100)}%</b>. {sum("changed").toLocaleString("he-IL")} מתוך {sum("segments").toLocaleString("he-IL")} קטעים שונים, {sum("missing").toLocaleString("he-IL")} חסרים באחד הנוסחים.
          </p>
          <h3 className="mt-3 text-sm font-semibold">היכן ההבדלים גדולים ביותר</h3>
          <ol className="mt-1 space-y-1 text-sm">
            {top.map((p) => (
              <li key={p.ref} className="flex justify-between gap-3 border-b border-line py-1">
                <Link href={`/compare/${p.ref}?${new URLSearchParams({ a, b })}`} className="text-accent hover:underline">{heRefFromUrl(p.ref)}</Link>
                <span className="tabular-nums">{Math.round((p.same / p.total) * 100)}% דמיון, {p.changed} קטעים שונים</span>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
