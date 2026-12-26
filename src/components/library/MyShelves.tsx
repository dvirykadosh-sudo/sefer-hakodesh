"use client";

import Link from "next/link";
import { useState } from "react";
import BookCover from "@/components/ui/BookCover";
import { BOOKS, bookUrlTitle } from "@/lib/catalog";
import { heRefFromUrl, parseUrlRef, studyHref } from "@/lib/refs";
import { useClientValue } from "@/lib/local-store";
import { loadHistory } from "@/lib/progress";
import { dropShelf, editShelf, newShelf, shelvesStore } from "@/lib/shelves";

const byEn = new Map(BOOKS.map((b) => [b.en, b]));
type Now = { en: string; ref: string };
const nowList = (): Now[] => { const out: Now[] = []; for (const h of loadHistory()) { const b = parseUrlRef(h.urlRef)?.book; if (b && !out.some((o) => o.en === b.en)) out.push({ en: b.en, ref: h.urlRef }); if (out.length > 7) break; } return out; };

/** מדף ״קורא עכשיו״: כל ספר נפתח בדיוק במקום שבו עצרתם */
export function ReadingNow() {
  const l = useClientValue(nowList, [] as Now[]);
  if (!l.length) return null;
  return (
    <section aria-labelledby="lib-now" className="mt-8" data-reading-now><h2 id="lib-now" className="font-serif text-3xl font-bold">קורא עכשיו</h2>
      <ul className="wsh">{l.map((x) => { const b = byEn.get(x.en)!; return <li key={x.en}><Link href={studyHref(x.ref)}><BookCover en={b.en} he={b.he} corpus={b.corpus} group={b.group} /><span className="wsh-t"><b>{b.he}</b>{heRefFromUrl(x.ref).replace(b.he, "").trim()}</span></Link></li>; })}</ul>
    </section>
  );
}

/** מדפים עם שם. משנים סדר בגרירה או בחיצים */
export default function MyShelves() {
  const all = shelvesStore.use(), [edit, setEdit] = useState<string | null>(null), [name, setName] = useState(""), [drag, setDrag] = useState<string | null>(null), [sure, setSure] = useState<string | null>(null);
  const move = (id: string, en: string, to: number) => editShelf(id, (s) => { const b = s.books.filter((x) => x !== en); b.splice(Math.max(0, Math.min(b.length, to)), 0, en); return { ...s, books: b }; });
  const B = "press min-h-11 rounded-lg border border-line px-4 hover:border-accent";
  return (
    <section aria-label="המדפים שלי" data-my-shelves={all.length}>
      {all.map((s) => (
        <div key={s.id} className="mt-10">
          <div className="flex flex-wrap items-center gap-3">
            {edit === s.id ? <input aria-label="שם המדף" value={s.name} maxLength={40} onChange={(e) => editShelf(s.id, (x) => ({ ...x, name: e.target.value }))} className="min-h-11 rounded-lg border border-line bg-surface px-3 font-serif text-2xl font-bold" /> : <h2 className="font-serif text-3xl font-bold">{s.name}</h2>}
            <button type="button" className={B} aria-pressed={edit === s.id} onClick={() => { setEdit(edit === s.id ? null : s.id); setSure(null); }}>{edit === s.id ? "סיום" : "עריכה"}</button>
            {edit === s.id && <button type="button" className={B} onClick={() => (sure === s.id ? dropShelf(s.id) : setSure(s.id))}>{sure === s.id ? "כן, למחוק את המדף" : "מחיקת המדף"}</button>}
          </div>
          {s.books.length ? <ul className="wsh">{s.books.map((en, i) => { const b = byEn.get(en); return b && (
            <li key={en} draggable={edit === s.id} onDragStart={() => setDrag(en)} onDragOver={(e) => drag && e.preventDefault()} onDrop={() => { if (drag && drag !== en) move(s.id, drag, i); setDrag(null); }}>
              <Link href={`/book/${bookUrlTitle(b)}`}><BookCover en={b.en} he={b.he} corpus={b.corpus} group={b.group} /><span className="wsh-t"><b>{b.he}</b></span></Link>
              {edit === s.id && <span className="wsh-e"><button type="button" aria-label={`להקדים את ${b.he}`} disabled={!i} onClick={() => move(s.id, en, i - 1)}>→</button><button type="button" aria-label={`להוציא את ${b.he} מהמדף`} onClick={() => editShelf(s.id, (x) => ({ ...x, books: x.books.filter((y) => y !== en) }))}>×</button><button type="button" aria-label={`לאחר את ${b.he}`} disabled={i === s.books.length - 1} onClick={() => move(s.id, en, i + 1)}>←</button></span>}
            </li>); })}</ul> : <p className="mt-3 text-muted">המדף ריק. בדף של כל ספר יש ״הוספה למדף״.</p>}
        </div>
      ))}
      <form className="mt-8 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; newShelf(name); setName(""); }}>
        <input aria-label="שם למדף חדש" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="שם למדף חדש, למשל: לשבת" className="min-h-11 min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 sm:max-w-xs" />
        <button type="submit" className={B}>מדף חדש</button>
      </form>
    </section>
  );
}

/** בדף הספר: הוספה למדף אישי */
export function AddToShelf({ en }: { en: string }) {
  const all = shelvesStore.use();
  return (
    <label className="inline-flex items-center"><span className="sr-only">הוספה למדף</span>
      <select value="" data-add-shelf className="press min-h-9 rounded-lg border border-line bg-surface px-3 text-sm" onChange={(e) => { const v = e.target.value; if (v === "+") newShelf("המדף שלי", [en]); else editShelf(v, (s) => ({ ...s, books: s.books.includes(en) ? s.books.filter((x) => x !== en) : [...s.books, en] })); }}>
        <option value="">הוספה למדף</option>{all.map((s) => <option key={s.id} value={s.id}>{s.books.includes(en) ? `להוציא מ: ${s.name}` : s.name}</option>)}<option value="+">מדף חדש</option>
      </select></label>
  );
}
