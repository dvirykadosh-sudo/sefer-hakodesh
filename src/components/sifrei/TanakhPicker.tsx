"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createLocalStore } from "@/lib/local-store";
import { studyHref } from "@/lib/refs";

interface Book { code: string; he: string; en: string; chapters: [number, string][]; parashot: [id: string, he: string, from: string][] }
const store = createLocalStore<{ to: string; book: string }>("sefer:tanakh-pick", { to: "text", book: "gn" });
const CELL = "press grid min-h-12 place-items-center rounded-lg border border-line bg-surface font-serif text-xl font-bold hover:border-accent hover:text-accent";

/** בחירת ספר ופרק בכל התנ״ך, אל הפסוקים או אל מאמרי העיון */
export default function TanakhPicker({ sections }: { sections: { id: string; he: string; books: Book[] }[] }) {
  const { to, book } = store.use(), [live, setLive] = useState(false);
  useEffect(() => setLive(true), []);
  const all = sections.flatMap((s) => s.books), b = all.find((x) => x.code === book) ?? all[0], text = to !== "essays";
  const pick = (code: string) => { store.set((s) => ({ ...s, book: code })); document.getElementById("tn-book")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  return (
    <div data-tanakh data-live={live ? "" : undefined}>
      {sections.map((s) => (
        <section key={s.id} className="mt-10" aria-labelledby={`tn-${s.id}`}>
          <h2 id={`tn-${s.id}`} className="font-serif text-2xl font-bold text-muted">{s.he}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {s.books.map((x) => <li key={x.code}><button type="button" aria-pressed={x.code === b.code} onClick={() => pick(x.code)} className={`press min-h-12 rounded-lg border px-4 font-serif text-xl font-bold ${x.code === b.code ? "border-accent bg-accent text-bg" : "border-line hover:border-accent"}`}>{x.he}</button></li>)}
          </ul>
        </section>
      ))}
      <section id="tn-book" className="mt-14 scroll-mt-24 border-t border-line pt-10" aria-labelledby="tn-h" data-picked={b.code}>
        <h2 id="tn-h" className="font-serif text-5xl font-bold" aria-live="polite">{b.he}</h2>
        <div role="group" aria-label="מה לפתוח" className="mt-5 flex flex-wrap gap-3">
          {[["text", "הפסוקים והמפרשים"], ["essays", "מאמרי העיון"]].map(([id, he]) => <button key={id} type="button" aria-pressed={text === (id === "text")} onClick={() => store.set((v) => ({ ...v, to: id }))} className={`press min-h-12 rounded-lg border px-5 text-lg font-semibold ${text === (id === "text") ? "border-accent text-accent" : "border-line hover:border-accent"}`}>{he}</button>)}
        </div>
        <h3 className="mt-8 font-serif text-2xl font-bold">לפי פרק</h3>
        <ol className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-10" data-chapters>
          {b.chapters.map(([n, he]) => <li key={n}><Link prefetch={false} href={text ? studyHref(`${b.en}.${n}`) : `/sifrei/${b.code}/${n}`} aria-label={`${b.he} פרק ${he}`} className={CELL}>{he.replace("׳", "")}</Link></li>)}
        </ol>
        {b.parashot.length > 0 && <>
          <h3 className="mt-10 font-serif text-2xl font-bold">לפי פרשה</h3>
          <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4" data-parashot>
            {b.parashot.map(([id, he, from]) => <li key={id}><Link prefetch={false} href={text ? studyHref(`${b.en}.${from}`) : `/sifrei/${b.code}/${id}`} className={CELL}>{he}</Link></li>)}
          </ul>
        </>}
      </section>
    </div>
  );
}
