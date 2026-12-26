"use client";
import { useEffect, useRef, useState } from "react";
import { countOf } from "@/lib/count";
import { offlineSupported, savePageOffline } from "@/lib/offline";
import { dropPack, getBook, outdated, PACK_NAMES, packsStore, readBook, searchPacks, type PackBook, type PackHit } from "@/lib/packs-client";
import { softName } from "@/lib/puzzles";
import { hebNumeral } from "@/lib/story-labels";
const BTN = "press min-h-12 rounded-lg px-6 text-lg font-bold", FIELD = "mt-1 block min-h-12 w-full rounded-lg border border-line bg-surface px-3 text-lg";
const mb = (n: number) => `${(n / 1_048_576).toFixed(1)} מ״ב`;
export default function Packs({ list }: { list: PackBook[] }) {
  const have = packsStore.use(), [run, setRun] = useState<{ p: string; at: number; of: number } | null>(null), [msg, setMsg] = useState(""), stop = useRef(false);
  const [book, setBook] = useState(""), [text, setText] = useState<string[][] | null>(null), [ch, setCh] = useState(1), [at, setAt] = useState(0);
  const [q, setQ] = useState(""), [res, setRes] = useState<{ total: number; hits: PackHit[] } | null>(null), reader = useRef<HTMLDivElement>(null);
  const mine = list.filter((b) => have[b.code]), cur = mine.find((b) => b.code === book) ?? mine[0];
  useEffect(() => { let on = true; if (cur) readBook(cur.code).then((t) => on && setText(t)).catch(() => on && setText(null)); return () => { on = false; }; }, [cur]);
  const load = async (p: string, l: PackBook[]) => {
    if (!offlineSupported()) return setMsg("הדפדפן הזה אינו מאפשר לשמור ספרים במכשיר.");
    stop.current = false; setMsg("");
    try {
      for (let i = 0; i < l.length && !stop.current; i++) { setRun({ p, at: i + 1, of: l.length }); await getBook(l[i]); }
      await savePageOffline("/packs").catch(() => undefined);
      setMsg(stop.current ? "ההורדה נעצרה. מה שירד נשמר." : "הכול נשמר, וכל קובץ נבדק מול החתימה שלו. הדף הזה נפתח גם בלי רשת.");
    } catch (e) { setMsg(e instanceof Error && /[א-ת]/.test(e.message) ? e.message : "ההורדה נקטעה. בדקו את החיבור ונסו שוב."); }
    setRun(null);
  };
  const go = (code: string, c: number, v = 0) => { setBook(code); setCh(c); setAt(v); reader.current?.scrollIntoView({ block: "start" }); };
  const chapter = text?.[Math.min(ch, text.length) - 1];
  return <>
    <ul className="mt-8 border-t border-line">{(Object.keys(PACK_NAMES) as (keyof typeof PACK_NAMES)[]).map((p) => { const l = list.filter((b) => b.p === p), n = l.filter((b) => have[b.code]).length, old = outdated(l, have), left = l.filter((b) => !have[b.code] || have[b.code].sha !== b.sha);
      return <li key={p} className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-6" data-pack={p} data-saved={n}><div><h2 className="font-serif text-3xl font-bold">{PACK_NAMES[p]}</h2><p className="mt-1 text-lg text-muted">{countOf(l.length, "ספרים")}, {mb(l.reduce((a, b) => a + b.n, 0))}. {n === l.length ? (old.length ? `יש עדכון ל־${old.length}.` : "שמור במכשיר.") : n ? `שמורים ${n}.` : ""}</p></div>
        <div className="flex flex-wrap items-center gap-4">{run?.p === p ? <><p role="status" className="text-lg tabular-nums">{run.at} מתוך {run.of}</p><button type="button" className={`${BTN} border border-line`} onClick={() => { stop.current = true; }}>עצירה</button></> : <>{left.length > 0 && <button type="button" disabled={!!run} className={`${BTN} bg-accent text-bg disabled:opacity-60`} onClick={() => load(p, left)}>{n ? "השלמה" : "הורדה"}</button>}{n > 0 && <button type="button" disabled={!!run} className="min-h-11 text-lg text-accent underline underline-offset-4" onClick={() => { void dropPack(l.map((b) => b.code)); setMsg(`${PACK_NAMES[p]}: נמחק מהמכשיר. אפשר להוריד שוב בכל עת.`); }}>מחיקה מהמכשיר</button>}</>}</div></li>; })}</ul>
    <p role="status" className="mt-4 min-h-8 text-lg" data-pack-msg>{msg}</p>
    {cur && <>
      <form className="mt-8" onSubmit={async (e) => { e.preventDefault(); setRes(await searchPacks(q)); }}><h2 className="font-serif text-3xl font-bold">חיפוש בלי רשת</h2><div className="mt-2 flex items-end gap-3"><label className="min-w-0 flex-1 text-lg">מילה או כמה מילים ברצף<input type="search" value={q} onChange={(e) => setQ(e.target.value)} className={FIELD} /></label><button className={`${BTN} bg-accent text-bg`}>חיפוש</button></div></form>
      {res && <section aria-live="polite" className="mt-4" data-pack-hits={res.total}><p className="text-lg text-muted">{res.total ? `${countOf(res.total, "תוצאות")}${res.total > res.hits.length ? `. מוצגות ${res.hits.length} הראשונות` : ""}` : "לא נמצא בספרים ששמורים במכשיר."}</p><ul className="max-h-[28rem] overflow-y-auto" tabIndex={res.hits.length ? 0 : -1} aria-label="תוצאות">{res.hits.map((h) => <li key={`${h.code}.${h.c}.${h.v}`} className="border-b border-line"><button type="button" onClick={() => go(h.code, h.c, h.v)} className="block w-full py-3 text-start hover:text-accent"><span className="text-muted">{h.he} {hebNumeral(h.c)}, {hebNumeral(h.v)}</span><span className="line-clamp-2 block font-serif text-xl leading-relaxed">{softName(h.t)}</span></button></li>)}</ul></section>}
      <section ref={reader} className="mt-12 scroll-mt-24"><h2 className="font-serif text-3xl font-bold">קריאה</h2><div className="mt-2 grid gap-4 sm:grid-cols-2"><label className="text-lg">ספר<select value={cur.code} onChange={(e) => go(e.target.value, 1)} className={FIELD}>{mine.map((b) => <option key={b.code} value={b.code}>{b.he}</option>)}</select></label><label className="text-lg">פרק<select value={ch} onChange={(e) => { setCh(Number(e.target.value)); setAt(0); }} className={FIELD}>{(text ?? [[]]).map((_, i) => <option key={i} value={i + 1}>{hebNumeral(i + 1)}</option>)}</select></label></div>
        {chapter && <ol className="mt-6 font-serif text-2xl leading-[2]" data-pack-text>{chapter.map((t, i) => <li key={i} className={i + 1 === at ? "rounded bg-accent/15" : ""}><span className="me-2 align-super text-sm text-muted">{hebNumeral(i + 1)}</span>{t}</li>)}</ol>}
        <div className="mt-6 flex justify-between text-lg">{ch > 1 ? <button type="button" onClick={() => go(cur.code, ch - 1)} className="min-h-11 text-accent">הפרק הקודם</button> : <span />}{text && ch < text.length && <button type="button" onClick={() => go(cur.code, ch + 1)} className="min-h-11 text-accent">הפרק הבא</button>}</div></section></>}
  </>;
}
