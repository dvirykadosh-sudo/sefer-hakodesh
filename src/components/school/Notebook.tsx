"use client";

import { foldAway } from "@/lib/fold";
import { useState } from "react";
import { createLocalStore } from "@/lib/local-store";
import PrintButton from "./PrintButton";

export interface NotebookNote { id: string; t: string; s: string; q: string; c: string }
export const notebookStore = createLocalStore<NotebookNote[]>("sefer:notebook", [], (r) => (Array.isArray(r) ? (r as NotebookNote[]).filter((n) => n && typeof n.id === "string" && typeof n.t === "string") : []));
const FIELDS: ["s" | "q" | "c", string, string][] = [["s", "מה למדתי", "שתיים או שלוש שורות במילים שלי"], ["q", "שאלה שנשארה לי", "מה עוד לא הבנתי?"], ["c", "ציטוט שאהבתי", "פסוק או משפט, עם המקור"]];
const EMPTY: NotebookNote = { id: "", t: "", s: "", q: "", c: "" };
const text = (n: NotebookNote) => [n.t, ...FIELDS.map(([k, l]) => (n[k] ? `${l}: ${n[k]}` : ""))].filter(Boolean).join("\n");

export default function Notebook() {
  const notes = notebookStore.use();
  const [draft, setDraft] = useState<NotebookNote>(EMPTY), [find, setFind] = useState(""), [msg, setMsg] = useState(""), [ask, setAsk] = useState("");
  const hits = notes.filter((n) => text(n).includes(find.trim()));
  const box = "mt-1 block w-full rounded-lg border border-line bg-bg px-3 py-2 text-lg", btn = "press inline-flex min-h-12 items-center rounded-lg border border-line px-5 font-semibold hover:border-accent";
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.t.trim()) return;
    notebookStore.set((l) => (draft.id ? l.map((n) => (n.id === draft.id ? draft : n)) : [{ ...draft, id: `${Date.now()}` }, ...l]));
    setDraft(EMPTY); setMsg("הסיכום נשמר");
  };
  const copy = async () => { try { await navigator.clipboard.writeText(hits.map(text).join("\n\n")); setMsg("הסיכומים הועתקו"); } catch { setMsg("ההעתקה לא הצליחה. אפשר להדפיס."); } };
  return (
    <>
      <form onSubmit={save} className="no-print mt-8 space-y-4 rounded-2xl border border-line bg-surface p-6" data-nb-form>
        <h2 className="font-serif text-2xl font-bold">{draft.id ? "עריכת סיכום" : "סיכום חדש"}</h2>
        <label className="block">מה למדנו<input required maxLength={120} className={box} value={draft.t} onChange={(e) => setDraft({ ...draft, t: e.target.value })} placeholder="בראשית פרק י״ח" /></label>
        {FIELDS.map(([k, l, p]) => <label key={k} className="block">{l}<textarea rows={k === "s" ? 4 : 2} maxLength={3000} className={box} value={draft[k]} placeholder={p} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} /></label>)}
        <div className="flex flex-wrap gap-3"><button className="press min-h-12 rounded-lg bg-accent px-6 font-semibold text-bg">שמירה</button>{draft.id && <button type="button" className={btn} onClick={() => setDraft(EMPTY)}>ביטול</button>}</div>
      </form>
      <p role="status" className="no-print mt-3 min-h-7">{msg}</p>
      {notes.length > 0 && <div className="no-print mt-4 flex flex-wrap items-end gap-3"><label>חיפוש<input type="search" className="mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3" value={find} onChange={(e) => setFind(e.target.value)} /></label><PrintButton label="הדפסה" /><button type="button" className={btn} onClick={copy}>העתקה למורה</button></div>}
      <ul className="mt-6" data-notes>{hits.map((n) => (
        <li key={n.id} className="break-inside-avoid border-b border-line py-7"><h2 className="font-serif text-3xl font-bold">{n.t}</h2>
          {FIELDS.map(([k, l]) => n[k] && <div key={k} className="mt-3"><h3 className="font-bold text-accent">{l}</h3><p className="whitespace-pre-wrap text-lg leading-relaxed">{n[k]}</p></div>)}
          <div className="no-print mt-4 flex flex-wrap gap-3"><button type="button" className={btn} onClick={() => { setDraft(n); setMsg(""); scrollTo({ top: 0 }); }}>עריכה</button>
            {ask === n.id ? <><button type="button" className={btn} onClick={(e) => foldAway(e.currentTarget, () => { notebookStore.set((l) => l.filter((x) => x.id !== n.id)); setAsk(""); if (draft.id === n.id) setDraft(EMPTY); }, () => notebookStore.set((l) => (l.some((x) => x.id === n.id) ? l : [n, ...l])), "הסיכום נמחק")}>כן, למחוק</button><button type="button" className={btn} onClick={() => setAsk("")}>להשאיר</button></> : <button type="button" className={btn} onClick={() => setAsk(n.id)}>מחיקה</button>}</div></li>
      ))}</ul>
      {!notes.length && <p className="no-print mt-6 text-lg text-muted">עוד אין סיכומים. הראשון יכול להיות קצר מאוד.</p>}
    </>
  );
}
