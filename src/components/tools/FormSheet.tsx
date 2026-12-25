"use client";

import { useState } from "react";
import type { FormDef } from "@/data/forms";
import { createLocalStore } from "@/lib/local-store";
import PrintButton from "@/components/school/PrintButton";

interface Saved { f: Record<string, string>; j: { id: string; at: number; a: string[] }[] }
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const store = createLocalStore<Record<string, Saved>>("sefer:forms", {}, (r) => {
  const out: Record<string, Saved> = {};
  if (isObj(r)) for (const [k, v] of Object.entries(r)) if (isObj(v)) out[k] = {
    f: isObj(v.f) ? Object.fromEntries(Object.entries(v.f).filter((e): e is [string, string] => typeof e[1] === "string")) : {},
    j: Array.isArray(v.j) ? v.j.filter((x) => isObj(x) && typeof x.id === "string" && typeof x.at === "number" && Array.isArray(x.a) && x.a.every((s) => typeof s === "string")).slice(-1000) as unknown as Saved["j"] : [],
  };
  return out;
});
const day = (t: number) => new Intl.DateTimeFormat("he-IL", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(t);
const F = "mt-1 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-lg";

export default function FormSheet({ def }: { def: FormDef }) {
  const s = store.use()[def.id] ?? { f: {}, j: [] }, [draft, setDraft] = useState<string[]>([]), [sure, setSure] = useState(false);
  const save = (n: Saved) => store.set((all) => ({ ...all, [def.id]: n })), put = (k: string, v: string) => save({ ...s, f: { ...s.f, [k]: v } });
  const used = s.j.length > 0 || Object.values(s.f).some(Boolean), B = "press min-h-12 rounded-lg border border-line bg-surface px-5 text-lg hover:border-accent";
  return (
    <div className="mt-8" data-form={def.id}>
      <div className="no-print mb-8 flex flex-wrap items-center gap-3"><PrintButton label={used ? "הדפסה" : "הדפסת דף ריק"} primary />
        {used && (sure ? <><button type="button" className={B} onClick={() => { save({ f: {}, j: [] }); setSure(false); }}>כן, למחוק הכול</button><button type="button" className={B} onClick={() => setSure(false)}>ביטול</button></> : <button type="button" className={B} onClick={() => setSure(true)}>התחלה מחדש</button>)}</div>
      {def.parts?.map((p, i) => p.k === "text" ? <label key={i} className="fs-q mb-6 block text-xl font-semibold">{p.t}{p.hint && <span className="block text-base font-normal text-muted">{p.hint}</span>}<textarea rows={p.rows ?? 2} maxLength={3000} value={s.f[i] ?? ""} onChange={(e) => put(String(i), e.target.value)} className={`${F} font-normal`} /></label>
        : p.k === "check" ? <fieldset key={i} className="mb-8 [break-inside:avoid]"><legend className="font-serif text-2xl font-bold">{p.t}</legend><div className="mt-1 grid gap-x-10 sm:grid-cols-2 print:grid-cols-2">{p.items.map((x, j) => <label key={x} className="flex min-h-12 cursor-pointer items-center gap-3 border-b border-line text-lg"><input type="checkbox" className="h-6 w-6 shrink-0 accent-[var(--color-accent)]" checked={s.f[`${i}.${j}`] === "1"} onChange={(e) => put(`${i}.${j}`, e.target.checked ? "1" : "")} />{x}</label>)}</div></fieldset>
        : <div key={i} className="mb-8 overflow-x-auto" tabIndex={0} role="region" aria-label={p.t}><table className="fs-t"><thead><tr><th scope="col"><span className="sr-only">{p.t}</span></th>{p.cols.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{(Array.isArray(p.rows) ? p.rows : Array.from({ length: p.rows }, (_, n) => String(n + 1))).map((r, y) => <tr key={r}><th scope="row">{r}</th>{p.cols.map((c, x) => <td key={c}><input aria-label={`${r}, ${c}`} maxLength={80} value={s.f[`${i}.${y}.${x}`] ?? ""} onChange={(e) => put(`${i}.${y}.${x}`, e.target.value)} /></td>)}</tr>)}</tbody></table></div>)}
      {def.journal && <>
        <form className={used ? "no-print" : ""} onSubmit={(e) => { e.preventDefault(); const a = def.journal!.prompts.map((_, i) => (draft[i] ?? "").trim()); if (!a.some(Boolean)) return; save({ ...s, j: [...s.j, { id: crypto.randomUUID(), at: Date.now(), a }] }); setDraft([]); }}>
          {def.journal.prompts.map((q, i) => <label key={q} className="fs-q mb-5 block text-xl font-semibold">{q}<textarea rows={2} maxLength={1500} value={draft[i] ?? ""} onChange={(e) => setDraft(Object.assign(def.journal!.prompts.map((_, k) => draft[k] ?? ""), { [i]: e.target.value }))} className={`${F} font-normal`} /></label>)}
          <button className="no-print press min-h-12 rounded-lg bg-accent px-8 text-lg font-bold text-bg">שמירה ביומן</button></form>
        <ol className="mt-10 divide-y divide-line">{[...s.j].reverse().map((e) => <li key={e.id} className="py-5 [break-inside:avoid]"><h2 className="font-serif text-2xl font-bold">{day(e.at)}</h2><dl>{e.a.map((a, i) => a && <div key={i} className="mt-2"><dt className="text-muted">{def.journal!.prompts[i]}</dt><dd className="whitespace-pre-wrap text-lg">{a}</dd></div>)}</dl><button type="button" className="no-print min-h-11 text-accent underline underline-offset-4" aria-label={`מחיקת הרישום של ${day(e.at)}`} onClick={() => save({ ...s, j: s.j.filter((x) => x.id !== e.id) })}>מחיקה</button></li>)}</ol></>}
      <p className="mt-8 text-muted">{def.note ?? "מה שכותבים כאן נשמר במכשיר הזה בלבד."}</p>
    </div>
  );
}
