"use client";

import Link from "next/link";
import { useState } from "react";
import PrintButton from "@/components/school/PrintButton";
import { notebookStore, type NotebookNote } from "@/components/school/Notebook";
import { bookmarksStore } from "@/lib/bookmarks";
import { downloadText } from "@/lib/browser-tools";
import { BOOKS, findBook } from "@/lib/catalog";
import { useClientValue } from "@/lib/local-store";
import { notesStore } from "@/lib/reader";
import { heRefFromUrl, studyHref } from "@/lib/refs";
import { statsStore } from "@/lib/stats";
import { chapterNotesStore } from "@/lib/study-extras";
import { studyLogStore } from "@/lib/study-log";

interface Item { b: string; o: number; at: string; href: string; x: string; q?: string }
const bookEn = (u: string) => u.split(".")[0].replace(/_/g, " "), ORDER = new Map(BOOKS.map((b, i) => [b.en, i]));
const spot = (u: string) => Number(u.match(/\.(\d+)/)?.[1] ?? 0), now = () => Date.now(), WEEK = 7 * 86_400_000;
const D = (t: number) => new Intl.DateTimeFormat("he-IL", { weekday: "long", day: "numeric", month: "long" }).format(t);
/** קובץ טקסט: שורה ריקה מפרידה בין הערות, והשורה הראשונה היא הכותרת */
export const splitNotes = (s: string) => s.replace(/\r/g, "").replace(/^\uFEFF/, "").split(/\n\s*\n+/).map((b) => b.trim()).filter(Boolean).slice(0, 300).map((b) => { const [t, ...r] = b.split("\n"); return { t: t.replace(/^[#*\-\s]+/, "").slice(0, 120), s: (r.join("\n").trim() || (t.length > 120 ? t : "")).slice(0, 3000) }; }).filter((x) => x.t);
export default function MyNotes() {
  const notes = notesStore.use(), ch = chapterNotesStore.use(), marks = bookmarksStore.use(), book = notebookStore.use(), stats = statsStore.use(), log = studyLogStore.use(), t = useClientValue(now, 0);
  const [tab, setTab] = useState<"n" | "a" | "w">("n"), [inn, setInn] = useState<{ t: string; s: string }[]>([]), [msg, setMsg] = useState("");
  const items: Item[] = [
    ...Object.values(notes).filter((n) => n.note).map((n) => ({ b: bookEn(n.urlRef), o: spot(n.urlRef) * 1000 + n.segment, at: n.heRef, href: studyHref(`${n.urlRef}.${n.segment}`), x: n.note!, q: n.excerpt })),
    ...Object.entries(ch).filter(([, v]) => v?.text).map(([u, v]) => ({ b: bookEn(u), o: spot(u) * 1000, at: `${heRefFromUrl(u)}, סיכום הפרק`, href: studyHref(u), x: v.text })),
    ...marks.filter((m) => m.note).map((m) => ({ b: bookEn(m.urlRef), o: spot(m.urlRef) * 1000 + m.segment, at: m.heRef, href: studyHref(`${m.urlRef}.${m.segment}`), x: m.note!, q: m.excerpt })),
  ];
  const groups = [...new Set(items.map((i) => i.b))].sort((a, b) => (ORDER.get(a) ?? 1e6) - (ORDER.get(b) ?? 1e6)).map((b) => ({ b, he: findBook(b)?.he ?? b, l: items.filter((i) => i.b === b).sort((x, y) => x.o - y.o) }));
  const album = [...new Map<string, { excerpt: string; heRef: string }>([...marks.map((m): [string, { excerpt: string; heRef: string }] => [`${m.urlRef}.${m.segment}`, m]), ...Object.values(notes).filter((n) => n.color).map((n): [string, { excerpt: string; heRef: string }] => [`${n.urlRef}.${n.segment}`, n])]).entries()].filter(([, v]) => v.excerpt);
  const refs = Object.entries(stats.refs).filter(([, r]) => r.lastAt > t - WEEK).sort((a, b) => a[1].lastAt - b[1].lastAt), mins = Object.entries(stats.minutes).filter(([k]) => Date.parse(`${k}T12:00:00`) > t - WEEK).reduce((n, [, m]) => n + m, 0), said = log.filter((e) => e.at > t - WEEK && (e.got || e.ask));
  const out = () => { downloadText([`# ההערות שלי`, ...groups.map((g) => `## ${g.he}\n\n${g.l.map((i) => `### ${i.at}\n${i.q ? `> ${i.q}\n\n` : ""}${i.x}`).join("\n\n")}`), ...(book.length ? [`## מחברת התלמיד\n\n${book.map((n) => `### ${n.t}\n${[n.s, n.q, n.c].filter(Boolean).join("\n")}`).join("\n\n")}`] : [])].join("\n\n"), "my-notes.md"); setMsg("הקובץ ירד למכשיר."); };
  const read = async (f?: File) => { if (!f) return; if (f.size > 1_000_000) { setInn([]); setMsg("הקובץ גדול מדי. אפשר עד מגה־בייט אחד."); return; } const s = await f.text(); if (s.includes("\uFFFD") || s.includes("\0")) { setInn([]); setMsg("אי אפשר לקרוא את הקובץ. שמרו אותו כקובץ טקסט (UTF-8) ונסו שוב."); return; } const l = splitNotes(s); setInn(l); setMsg(l.length ? "" : "לא נמצאו הערות בקובץ."); };
  const add = () => { const at = Date.now(); notebookStore.set((l: NotebookNote[]) => [...inn.map((x, i) => ({ id: `${at}-${i}`, t: x.t, s: x.s, q: "", c: "" })), ...l]); setMsg(`${inn.length === 1 ? "הערה אחת נוספה" : `${inn.length} הערות נוספו`} למחברת התלמיד.`); setInn([]); };
  const B = "press min-h-12 rounded-lg border border-line bg-surface px-5 text-lg hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-bg", none = "mt-6 text-lg text-muted";
  return (
    <div className="mt-8" data-my-notes={tab}>
      <div role="group" aria-label="תצוגה" className="no-print flex flex-wrap gap-2">{([["n", "ההערות שלי"], ["a", "אלבום ציטוטים"], ["w", "השבוע שלי"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={tab === k} className={B} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === "n" && <><div className="no-print mt-6 flex flex-wrap items-center gap-3">{(items.length > 0 || book.length > 0) && <><button type="button" className={B} onClick={out}>הורדה לקובץ</button><PrintButton label="הדפסה" /></>}<label className={`${B} inline-flex cursor-pointer items-center focus-within:border-accent`}>הוספה מקובץ טקסט<input type="file" accept=".txt,.md,text/plain" className="sr-only" onChange={(e) => { void read(e.target.files?.[0]); e.target.value = ""; }} /></label></div>
        <p role="status" className="no-print mt-3 min-h-7 text-lg">{msg}</p>
        {inn.length > 0 && <div className="no-print rounded-2xl border border-gold p-5" data-import><h2 className="font-serif text-2xl font-bold">{inn.length === 1 ? "נמצאה הערה אחת" : `נמצאו ${inn.length} הערות`}</h2><ul className="mt-2 list-inside list-disc text-lg">{inn.slice(0, 5).map((x, i) => <li key={i}>{x.t}</li>)}</ul>{inn.length > 5 && <p>ועוד {inn.length - 5}</p>}<div className="mt-3 flex gap-3"><button type="button" className={B} onClick={add}>הוספה למחברת</button><button type="button" className={B} onClick={() => setInn([])}>ביטול</button></div></div>}
        {groups.map((g) => <section key={g.b} className="mt-10"><h2 className="font-serif text-4xl font-bold">{g.he}</h2><ul className="divide-y divide-line">{g.l.map((i, k) => <li key={k} className="py-5 [break-inside:avoid]"><Link href={i.href} className="text-accent underline underline-offset-4">{i.at}</Link>{i.q && <p className="mt-2 font-serif text-xl leading-loose text-muted">{i.q}</p>}<p className="mt-1 whitespace-pre-wrap text-xl leading-relaxed">{i.x}</p></li>)}</ul></section>)}
        {!items.length && <p className={none}>עוד אין הערות על ספרים. במסך הלימוד לוחצים על פסוק ואז על ״הערה״.{book.length > 0 && <> ב<Link href="/notebook" className="text-accent underline underline-offset-4">מחברת התלמיד</Link> יש {book.length}.</>}</p>}</>}
      {tab === "a" && (album.length ? <><div className="no-print mt-6"><PrintButton label="הדפסת האלבום" primary /></div><ul className="mt-6" data-album>{album.map(([k, v]) => <li key={k} className="border-b border-line py-10 text-center [break-inside:avoid]"><p className="mx-auto max-w-2xl font-serif text-3xl leading-loose">{v.excerpt}{v.excerpt.length >= 118 && "…"}</p><Link href={studyHref(k)} className="mt-2 inline-block text-muted hover:text-accent">{v.heRef}</Link></li>)}</ul></> : <p className={none}>כאן יתאספו הפסוקים והקטעים שתסמנו בסימנייה או בצבע.</p>)}
      {tab === "w" && t > 0 && <section className="mt-8" data-week-page><h2 className="font-serif text-4xl font-bold">מה למדתי השבוע</h2><p className="mt-1 text-lg text-muted">{D(t - WEEK + 86_400_000)} עד {D(t)}</p>
        {refs.length || mins || said.length ? <><p className="mt-5 text-2xl">{refs.length === 1 ? "מקום אחד" : `${refs.length} מקומות`}{mins > 0 && `, ${mins === 1 ? "דקה אחת" : `${mins} דקות`} של לימוד`}.</p><ul className="mt-4 divide-y divide-line">{refs.map(([u, r]) => <li key={u} className="flex justify-between gap-4 py-3 text-xl"><Link href={studyHref(u)} className="hover:text-accent">{r.heRef}</Link><span className="text-base text-muted">{r.completedAt ? "הושלם" : "התחלתי"}</span></li>)}</ul>
          {said.length > 0 && <><h3 className="mt-8 font-serif text-2xl font-bold">במילים שלי</h3><ul className="divide-y divide-line">{said.map((e) => <li key={e.id} className="py-3 text-lg">{e.got}{e.ask && <span className="block text-muted">שאלה: {e.ask}</span>}</li>)}</ul></>}<div className="no-print mt-8"><PrintButton label="הדפסה" primary /></div></> : <p className={none}>עוד לא נרשם לימוד השבוע.</p>}</section>}
    </div>
  );
}
