"use client";
import { useState } from "react";
import { downloadText } from "@/lib/browser-tools";
import { toBraille, toBrf } from "@/lib/braille";
/** טקסט לברייל: בוחרים מתוך הרשימה או כותבים, ומורידים קובץ למדפסת ברייל */
export default function Braille({ texts }: { texts: { id: string; t: string; x: string }[] }) {
  const [id, setId] = useState(texts[0].id), [own, setOwn] = useState(""), [v, setV] = useState(false), t = id === "own" ? own : texts.find((x) => x.id === id)!.x, b = toBraille(t, v);
  const f = "mt-1 min-h-12 w-full rounded-lg border border-line bg-bg px-3 text-lg";
  return (
    <div className="mt-8" data-braille>
      <div className="no-print grid gap-4 sm:grid-cols-2"><label className="text-lg">הטקסט<select value={id} onChange={(e) => setId(e.target.value)} className={f}>{texts.map((x) => <option key={x.id} value={x.id}>{x.t}</option>)}<option value="own">טקסט משלי</option></select></label><label className="flex min-h-12 items-center gap-3 self-end text-lg"><input type="checkbox" checked={v} onChange={(e) => setV(e.target.checked)} className="h-5 w-5" /> עם ניקוד</label></div>
      {id === "own" && <label className="mt-4 block text-lg">כתבו כאן<textarea value={own} onChange={(e) => setOwn(e.target.value)} maxLength={20000} rows={5} className={`${f} py-2`} /></label>}
      <div className="mt-6 grid gap-8 md:grid-cols-2"><div><h2 className="text-lg font-bold text-gold">בעברית</h2><p className="whitespace-pre-line font-serif text-xl leading-loose">{t}</p></div><div><h2 className="text-lg font-bold text-gold">בברייל</h2><p dir="ltr" lang="he-Brai" className="whitespace-pre-line break-words text-2xl leading-relaxed" data-cells>{b}</p></div></div>
      <div className="no-print mt-6 flex flex-wrap gap-3"><button type="button" disabled={!b.trim()} className="btn btn-1" onClick={() => downloadText(toBrf(b), `braille-${id}.brf`, "text/plain;charset=us-ascii")}>קובץ למדפסת ברייל</button><button type="button" disabled={!b.trim()} className="btn btn-2" onClick={() => downloadText(b, `braille-${id}.txt`, "text/plain;charset=utf-8")}>קובץ לצג ברייל</button></div>
    </div>
  );
}
