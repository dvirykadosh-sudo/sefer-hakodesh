"use client";

import type { ReactNode } from "react";
import { createLocalStore } from "@/lib/local-store";

/** איך מחלקים את חומשי התורה: לפי פרשה או לפי פרק. הבחירה נזכרת ותקפה לכל החומשים */
export const byStore = createLocalStore<string>("sefer:torah-by", "parasha", (r) => (r === "chapter" ? "chapter" : "parasha"));

export default function ByTabs({ parasha, chapters }: { parasha: ReactNode; chapters: ReactNode }) {
  const by = byStore.use();
  return (
    <section className="mt-12" aria-label="חלוקת הספר" data-by-tabs>
      <div role="group" aria-label="איך לקרוא את הספר" className="flex flex-wrap gap-3">
        {[["parasha", "לפי פרשה"], ["chapter", "לפי פרק"]].map(([id, he]) => (
          <button key={id} type="button" aria-pressed={by === id} onClick={() => byStore.set(id)} className={`press min-h-12 rounded-lg border px-6 font-serif text-xl font-bold ${by === id ? "border-accent bg-accent text-bg" : "border-line hover:border-accent"}`}>{he}</button>
        ))}
      </div>
      <div hidden={by !== "parasha"}>{parasha}</div>
      <div hidden={by !== "chapter"} className="mt-8">{chapters}</div>
    </section>
  );
}
