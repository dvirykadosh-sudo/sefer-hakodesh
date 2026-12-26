"use client";

import BookCover from "@/components/ui/BookCover";
import Icon from "@/components/ui/Icon";
import { countOf } from "@/lib/count";
import type { Corpus } from "@/lib/catalog";
import { parseUrlRef } from "@/lib/refs";

type Group = { key: string; he: string; cover?: { en: string; he: string; corpus: Corpus; group?: string }; pages: string[] };
/** הדפים השמורים כמדף: כריכה לכל ספר, ובלחיצה הפרקים ששמרתם ממנו */
export default function SavedShelf({ saved, name, date, onRemove }: { saved: string[]; name: (p: string) => string; date: (p: string) => string; onRemove: (p: string) => void }) {
  const m = new Map<string, Group>(), add = (key: string, he: string, p: string, cover?: Group["cover"]) => { const g = m.get(key) ?? { key, he, cover, pages: [] }; g.pages.push(p); m.set(key, g); };
  for (const p of saved) {
    const b = p.startsWith("/study/") ? parseUrlRef(decodeURIComponent(p.slice(7)))?.book : null;
    if (b) add(b.en, b.he, p, { en: b.en, he: b.he, corpus: b.corpus, group: b.group });
    else if (p.startsWith("/siddur")) add("SIDDUR", "סידור", p, { en: "SIDDUR", he: "סידור עדות המזרח", corpus: "MACHSHAVA", group: "תפילה וברכות" });
    else if (p.startsWith("/machzor")) add("MACHZOR", "מחזור", p, { en: "MACHZOR", he: "מחזור", corpus: "MACHSHAVA", group: "תפילה וברכות" });
    else if (p.startsWith("/sifrei/")) add("sifrei", "ספרי הקודש", p);
    else add("etc", "דפים נוספים", p);
  }
  return (
    <div className="ofs" data-saved-shelf={m.size}>
      {[...m.values()].map((g) => (
        <details key={g.key}>
          <summary><span aria-hidden>{g.cover ? <BookCover {...g.cover} /> : <span className="ofs-paper"><Icon name={g.key === "etc" ? "doc" : "books"} /></span>}</span><b>{g.he}</b><small>{countOf(g.pages.length, "דפים")}</small></summary>
          <ul className="mt-3 divide-y divide-line">{g.pages.map((p) => <li key={p} className="flex items-center justify-between gap-3"><a href={p} className="flex min-h-12 flex-1 items-center font-semibold hover:text-accent">{name(p)}</a><span className="text-sm text-muted">{date(p)}</span><button type="button" aria-label={`הסרת ${name(p)}`} onClick={() => onRemove(p)} className="min-h-11 px-2 text-sm text-muted underline">הסרה</button></li>)}</ul>
        </details>
      ))}
    </div>
  );
}
