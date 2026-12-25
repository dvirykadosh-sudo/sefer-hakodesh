"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { GLOSSARY } from "@/data/glossary";
import { copyText } from "@/lib/toast";
import { parseHebrewRef, studyHref } from "@/lib/refs";

interface Verse { ref: string; he: string; text: string; note?: string }
interface Result { total: number; verses: Verse[]; books?: { he: string; n: number }[]; note?: string }
const MODES: [string, string, string, string][] = [
  ["memory", "אני זוכר חלק מהפסוק", "כותבים כמה מילים, בכל סדר.", "מים רבים אהבה"],
  ["quote", "בדיקת ציטוט", "מדביקים משפט ורואים אם הוא מדויק ומאיפה הוא.", "טוב שם משמן טוב"],
  ["map", "איפה המילה מופיעה", "מילה אחת, ומספר ההופעות בכל ספר.", "שלום"],
  ["initials", "לפי ראשי תיבות", "אותיות שפותחות מילים רצופות.", "אלול"],
  ["finals", "לפי סופי תיבות", "אותיות שסוגרות מילים רצופות.", "מילה"],
  ["name", "פסוק לשם שלי", "פסוקים שמתחילים באות הראשונה של השם ונגמרים באחרונה.", "יעקב"],
  ["gematria", "לפי גימטריה", "מילה, שם או מספר, והפסוקים ששווים להם.", "אהבה רבה"],
  ["near", "שתי מילים קרובות", "שתי מילים בפסוק אחד, עד חמש מילים ביניהן.", "צדק שלום"],
  ["refs", "קישורים למראי מקום", "מדביקים טקסט, וכל מראה מקום הופך לקישור.", "עיין בבראשית יב, א ובמשלי ג, ה"],
  ["abbr", "פתיחת ראשי תיבות", "מדביקים טקסט ומקבלים אותו בלי קיצורים.", "ת״ר שהקב״ה"],
];
const LOCAL = new Set(["refs", "abbr"]);
const quoteless = (s: string) => s.replace(/["״”“'׳]/g, "");
const ABBR = new Map(GLOSSARY.filter((g) => /["״]/.test(g.term)).map((g) => [quoteless(g.term), g]));

/** מראי מקום בטקסט חופשי: שם ספר, פרק ופסוק */
function linkify(text: string) {
  const out: (string | { t: string; href: string })[] = [], re = /([א-ת][א-ת״"' ]{1,18}?) ([א-ת]{1,3}[׳'״"]?[א-ת]?)[,:] ?([א-ת]{1,3}[׳'״"]?[א-ת]?)(?![א-ת])/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    // השם עשוי לכלול מילים שלפניו או אות שימוש
    const words = m[1].split(" ");
    for (let i = 0; i < words.length; i++) {
      const name = words.slice(i).join(" "), tries = [name, name.replace(/^[ובלמכשד]/, ""), name.replace(/^[וש][בלמכד]/, "")];
      const r = tries.map((n) => parseHebrewRef(`${n} ${m[2]}, ${m[3]}`)).find(Boolean);
      if (!r) continue;
      const at = m.index + words.slice(0, i).join(" ").length + (i ? 1 : 0);
      out.push(text.slice(last, at), { t: text.slice(at, m.index + m[0].length), href: studyHref(r.urlRef) });
      last = m.index + m[0].length;
      break;
    }
  }
  out.push(text.slice(last));
  return out;
}
/** פתיחת קיצורים לפי המילון של האתר, גם עם אות שימוש לפניהם */
const expand = (text: string) => text.replace(/[א-ת]+["״”][א-ת]/g, (w) => {
  const k = quoteless(w), n = [0, 1, 2].find((i) => k.length - i > 1 && /^[ובלמכשהד]*$/.test(k.slice(0, i)) && ABBR.has(k.slice(i))), g = n === undefined ? undefined : ABBR.get(k.slice(n));
  return g ? `${k.slice(0, n)}${g.meaning.split(/ [–—(\/]|[,;.]/)[0]}` : w;
});

export default function VerseTools({ mode, text }: { mode?: string; text: string }) {
  const [m, setM] = useState(MODES.some((x) => x[0] === mode) ? mode! : "memory"), [q, setQ] = useState(text), [res, setRes] = useState<Result | null>(null), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const cur = MODES.find((x) => x[0] === m)!;
  const run = useCallback(async (mm: string, qq: string) => {
    if (!qq.trim() || LOCAL.has(mm)) return;
    setBusy(true); setErr("");
    try {
      const r = await fetch(`/api/pesukim?m=${mm}&q=${encodeURIComponent(qq)}`), j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setRes(j);
      history.replaceState(null, "", `/pesukim?m=${mm}&q=${encodeURIComponent(qq)}`);
    } catch (e) { setRes(null); setErr(e instanceof Error && /[א-ת]/.test(e.message) ? e.message : "החיפוש לא הצליח. נסו שוב."); } finally { setBusy(false); }
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (text) void run(m, text); }, []);
  const pick = (id: string) => { setM(id); setRes(null); setErr(""); };
  const max = Math.max(1, ...(res?.books ?? []).map((b) => b.n));
  return (
    <div className="mt-8" data-verse-tools={m}>
      <div className="flex flex-wrap gap-2" role="group" aria-label="סוג החיפוש">
        {MODES.map(([id, t]) => <button key={id} type="button" aria-pressed={m === id} onClick={() => pick(id)} className="press min-h-11 rounded-lg border border-line bg-surface px-4 text-lg aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-bg">{t}</button>)}
      </div>
      <form className="mt-6" onSubmit={(e) => { e.preventDefault(); void run(m, q); }}>
        <label htmlFor="vt-q" className="block text-lg">{cur[2]}</label>
        <div className="mt-2 flex flex-wrap items-start gap-2">
          <textarea id="vt-q" dir="rtl" rows={LOCAL.has(m) ? 4 : 1} value={q} maxLength={2000} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !LOCAL.has(m)) { e.preventDefault(); void run(m, q); } }} className="min-h-14 min-w-0 flex-1 basis-72 rounded-lg border border-line bg-surface px-4 py-3 font-serif text-2xl" />
          {!LOCAL.has(m) && <button className="press min-h-14 rounded-lg bg-accent px-7 text-lg font-bold text-bg disabled:opacity-60" disabled={busy}>{busy ? "מחפש…" : "חיפוש"}</button>}
        </div>
        <button type="button" onClick={() => { setQ(cur[3]); void run(m, cur[3]); }} className="mt-2 min-h-11 text-accent underline underline-offset-4">דוגמה: {cur[3]}</button>
      </form>
      {err && <p role="alert" className="mt-6 text-lg">{err}</p>}
      {m === "refs" && q.trim() && <p className="mt-6 whitespace-pre-wrap rounded-2xl border border-line bg-surface p-6 text-xl leading-loose" data-vt-out>{linkify(q).map((x, i) => (typeof x === "string" ? x : <Link key={i} href={x.href} className="text-accent underline underline-offset-4">{x.t}</Link>))}</p>}
      {m === "abbr" && q.trim() && <div className="mt-6 rounded-2xl border border-line bg-surface p-6"><p className="whitespace-pre-wrap text-xl leading-loose" data-vt-out>{expand(q)}</p><button type="button" onClick={() => copyText(expand(q), "הטקסט הועתק")} className="press mt-3 min-h-11 rounded-lg border border-line px-4">העתקה</button><p className="mt-3 text-sm text-muted">קיצור שאינו במילון של האתר נשאר כמו שהוא. יש קיצורים עם כמה פירושים, ולכן כדאי לבדוק לפי ההקשר.</p></div>}
      {res && !LOCAL.has(m) && (
        <section aria-live="polite" className="mt-8">
          <p className="text-lg text-muted">{res.books ? `${res.total.toLocaleString("he-IL")} הופעות. ` : res.total ? `${res.total.toLocaleString("he-IL")} פסוקים${res.total > res.verses.length ? `, מוצגים ${res.verses.length}` : ""}. ` : res.note ? "" : "לא נמצא פסוק. "}{res.note}</p>
          {res.books && res.total > 0 && <ol className="vt-map mt-6" aria-label="מספר ההופעות בכל ספר">{res.books.map((b) => <li key={b.he}><span className="vt-bar" style={{ height: `${(b.n / max) * 100}%` }} data-zero={b.n ? undefined : ""} /><span className="vt-n">{b.n || ""}</span><span className="vt-he">{b.he}</span></li>)}</ol>}
          <ol className="mt-6 divide-y divide-line">
            {res.verses.map((v) => <li key={v.ref} className="py-5"><Link href={studyHref(v.ref)} className="font-semibold text-accent hover:underline">{v.he}</Link><p className="text-source mt-1 text-2xl">{v.text}</p>{v.note && <p className="mt-1 text-muted">{v.note}</p>}</li>)}
          </ol>
        </section>
      )}
    </div>
  );
}
