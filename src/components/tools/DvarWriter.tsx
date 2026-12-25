"use client";

import { useState } from "react";
import { createLocalStore } from "@/lib/local-store";
import { downloadText } from "@/lib/browser-tools";
import { copyText } from "@/lib/toast";

const STEPS: [key: string, title: string, hint: string, rows: number][] = [
  ["verse", "הפסוק", "על איזה פסוק או מאמר מדברים? כתבו מילים שאתם זוכרים ולחצו על חיפוש.", 3],
  ["ask", "השאלה", "מה לא מובן כאן? מילה מיותרת, סדר מוזר, סתירה לפסוק אחר. שאלה אחת חזקה מספיקה.", 3],
  ["answer", "מה אמרו המפרשים", "הביאו תשובה אחת או שתיים, וכתבו מי אמר אותן והיכן.", 5],
  ["idea", "הרעיון", "מה התשובה מלמדת על האדם, על הקדוש ברוך הוא או על התורה?", 4],
  ["home", "מה לוקחים הביתה", "דבר אחד קטן שאפשר לעשות כבר השבוע.", 3],
];
type Draft = Record<string, string>;
const store = createLocalStore<Draft>("sefer:dvar-draft", {}, (r) => (r && typeof r === "object" && !Array.isArray(r) ? (Object.fromEntries(Object.entries(r).filter(([, v]) => typeof v === "string").map(([k, v]) => [k, (v as string).slice(0, 6000)])) as Draft) : {}));
interface Hit { ref: string; he: string; text: string }

export default function DvarWriter() {
  const d = store.use(), [hits, setHits] = useState<Hit[] | null>(null), [err, setErr] = useState(""), [busy, setBusy] = useState(false), set = (k: string, v: string) => store.set((x) => ({ ...x, [k]: v }));
  const words = STEPS.map(([k]) => d[k] ?? "").join(" ").split(/\s+/).filter(Boolean).length, done = STEPS.filter(([k]) => d[k]?.trim()).length;
  const text = [d.title, ...STEPS.map(([k]) => d[k])].filter((x) => x?.trim()).join("\n\n");
  const find = async () => {
    setBusy(true); setErr("");
    try { const r = await fetch(`/api/pesukim?m=memory&q=${encodeURIComponent((d.verse ?? "").slice(0, 200))}`), j = await r.json(); if (!r.ok) throw 0; setHits(j.verses.slice(0, 4)); } catch { setErr("החיפוש לא הצליח. נסו שוב."); }
    setBusy(false);
  };
  const B = "press min-h-12 rounded-lg border border-line bg-surface px-5 text-lg hover:border-accent disabled:opacity-50";
  return (
    <div className="mt-10 max-w-3xl" data-dvar-writer>
      <label className="block text-xl font-semibold">כותרת<input maxLength={100} value={d.title ?? ""} onChange={(e) => set("title", e.target.value)} className="dvw-in mt-1 min-h-14 font-serif text-3xl font-bold" /></label>
      <ol className="mt-8 space-y-10">{STEPS.map(([k, t, hint, rows], i) => <li key={k} className="dvw-step" data-done={d[k]?.trim() ? "" : undefined}>
        <label className="block"><span className="font-serif text-3xl font-bold">{t}</span><span className="mt-1 block text-muted">{hint}</span><textarea rows={rows} maxLength={6000} value={d[k] ?? ""} onChange={(e) => set(k, e.target.value)} className="dvw-in mt-2 py-2 font-serif text-xl leading-relaxed" /></label>
        {i === 0 && <div className="no-print mt-2"><button type="button" className={B} disabled={busy || (d.verse ?? "").trim().length < 3} onClick={find}>{busy ? "מחפש…" : "חיפוש הפסוק"}</button>{err && <p role="alert" className="mt-2">{err}</p>}
          {hits && <ul className="mt-3 divide-y divide-line" aria-label="פסוקים שנמצאו">{hits.length ? hits.map((h) => <li key={h.ref}><button type="button" className="w-full py-3 text-start hover:text-accent" onClick={() => { set("verse", `${h.text} (${h.he})`); setHits(null); }}><span className="text-source text-xl">{h.text}</span> <span className="text-muted">{h.he}</span></button></li>) : <li className="py-2 text-muted">לא נמצא פסוק כזה.</li>}</ul>}</div>}
      </li>)}</ol>
      <div className="no-print sticky bottom-0 mt-8 flex flex-wrap items-center gap-3 border-t border-line bg-bg py-3 max-sm:bottom-16">
        <p className="grow text-lg" role="status">{done} מתוך {STEPS.length} · {words} מילים · {words < 65 ? "פחות מדקה" : `כ-${Math.round(words / 130) || 1} דקות דיבור`}</p>
        <button type="button" className={B} disabled={!text} onClick={() => void copyText(text)}>העתקה</button><button type="button" className={B} disabled={!text} onClick={() => downloadText(text, "dvar-torah.txt", "text/plain")}>קובץ</button><button type="button" className={B} disabled={!text} onClick={() => window.print()}>הדפסה</button>
      </div>
    </div>
  );
}
