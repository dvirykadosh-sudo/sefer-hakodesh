"use client";

import { useState } from "react";
import { createLocalStore } from "@/lib/local-store";
import { shareOut } from "@/lib/siyum-share";
import { hebNumeral } from "@/lib/story-labels";
import PrintButton from "./PrintButton";

interface Saved { set: string; names: string; ded: string; by: string; done: number[] }
const store = createLocalStore<Saved>("sefer:siyum-share", { set: "tehillim", names: "", ded: "", by: "", done: [] });

export default function ShareSiyum({ sets }: { sets: { id: string; he: string; books: [string, number][] }[] }) {
  const s = store.use(), [msg, setMsg] = useState("");
  const set = sets.find((x) => x.id === s.set) ?? sets[0], names = s.names.split(/[\n,]/).map((x) => x.trim()).filter(Boolean).slice(0, 300);
  const parts = names.length ? shareOut(set.books, names.length) : [];
  const label = (p: (typeof parts)[number]) => p.map((x) => `${x.he} ${x.from === x.to ? `פרק ${hebNumeral(x.from)}` : `פרקים ${hebNumeral(x.from)} עד ${hebNumeral(x.to)}`}`).join(", ") || "מצטרפים לסיום";
  const up = (v: Partial<Saved>) => store.set((o) => ({ ...o, ...v }));
  const box = "mt-1 block w-full rounded-lg border border-line bg-bg px-3 py-2 text-lg min-h-12";
  const text = [`מסיימים יחד: ${set.he}`, s.ded, s.by && `עד ${s.by}`, "", ...names.map((n, i) => `${n}: ${label(parts[i])}`)].filter((x, i) => x || i === 3).join("\n");
  const copy = async () => { try { await navigator.clipboard.writeText(text); setMsg("הרשימה הועתקה. אפשר להדביק בקבוצה."); } catch { setMsg("ההעתקה לא הצליחה. אפשר להדפיס."); } };
  return (
    <>
      <div className="no-print mt-8 grid gap-4 sm:grid-cols-2">
        <label>מה מסיימים<select className={box} value={set.id} onChange={(e) => up({ set: e.target.value, done: [] })}>{sets.map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</select></label>
        <label>עד מתי<input className={box} maxLength={40} value={s.by} onChange={(e) => up({ by: e.target.value })} placeholder="שבועות" /></label>
        <label className="sm:col-span-2">הקדשה<input className={box} maxLength={90} value={s.ded} onChange={(e) => up({ ded: e.target.value })} placeholder="לעילוי נשמת, לרפואת" /></label>
        <label className="sm:col-span-2">המשתתפים, שם בכל שורה<textarea rows={6} className={box} value={s.names} onChange={(e) => up({ names: e.target.value, done: [] })} data-names /></label>
      </div>
      {names.length > 0 && <>
        <div className="no-print mt-5 flex flex-wrap gap-3"><button type="button" onClick={copy} className="press min-h-12 rounded-lg bg-accent px-6 font-semibold text-bg">העתקת הרשימה</button><PrintButton label="הדפסה" /></div>
        <p role="status" className="no-print mt-3 min-h-7">{msg}</p>
        <section className="mt-6" aria-labelledby="sh-h"><h2 id="sh-h" className="font-serif text-3xl font-bold">{set.he}</h2>{s.ded && <p className="mt-1 text-lg">{s.ded}</p>}{s.by && <p className="mt-1 text-lg">מסיימים עד {s.by}</p>}
          <p className="no-print mt-2 text-muted">סיימו {s.done.length} מתוך {names.length}</p>
          <ul className="mt-3" data-shares>{names.map((n, i) => <li key={i} className="break-inside-avoid border-b border-line py-3"><label className="flex min-h-11 cursor-pointer items-center gap-4"><input type="checkbox" className="h-5 w-5" checked={s.done.includes(i)} onChange={() => up({ done: s.done.includes(i) ? s.done.filter((x) => x !== i) : [...s.done, i] })} /><span><b className="font-serif text-xl">{n}</b><span className="block text-lg">{label(parts[i])}</span></span></label></li>)}</ul></section>
      </>}
    </>
  );
}
