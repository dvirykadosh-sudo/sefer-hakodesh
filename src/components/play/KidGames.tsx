"use client";
import { useMemo, useState } from "react";
import { createLocalStore, useClientValue } from "@/lib/local-store";
import { todayIso } from "@/lib/progress-date";
const Pic = ({ h, big }: { h: string; big?: boolean }) => <svg viewBox="0 0 100 100" className={`k-art ${big ? "!h-40 !w-40" : "!h-16 !w-16"}`} aria-hidden dangerouslySetInnerHTML={{ __html: h }} />;
const day = (iso: string) => Math.floor(Date.parse(`${iso}T00:00:00Z`) / 86_400_000);
/** חידת היום: רמז, רמז נוסף, ציור, תשובה */
export function Riddle({ list }: { list: { q: string; h: string; a: string; art: string }[] }) {
  const iso = useClientValue(() => todayIso(), ""), [step, setStep] = useState(0), [d, setD] = useState(0);
  if (!iso) return <p className="mt-8 text-muted">טוען את החידה…</p>;
  const r = list[(day(iso) + d) % list.length];
  return <section className="mt-8 max-w-2xl" data-riddle><p className="text-lg text-gold">{d ? "עוד חידה" : "החידה של היום"}</p><h2 className="mt-2 font-serif text-4xl font-bold leading-snug">{r.q}</h2>
    <div aria-live="polite" className="mt-5 min-h-52">{step > 0 && <p className="text-2xl">{r.h}</p>}{step > 1 && <Pic h={r.art} big />}{step > 2 && <p className="font-serif text-4xl font-bold text-gold">{r.a}</p>}</div>
    <div className="flex flex-wrap gap-3">{step < 3 && <button type="button" className="btn btn-1" onClick={() => setStep(step + 1)}>{["רמז", "רמז מצויר", "התשובה"][step]}</button>}<button type="button" className="btn btn-2" onClick={() => { setD(d + 1); setStep(0); }}>חידה אחרת</button></div></section>;
}
/** בונים מילה מן הפרשה, אות אחר אות */
export function Letters({ sets }: { sets: { id: string; he: string; w: string[] }[] }) {
  const [id, setId] = useState(sets[0].id), [k, setK] = useState(0), [got, setGot] = useState<number[]>([]), [miss, setMiss] = useState(-1), s = sets.find((x) => x.id === id)!, w = s.w[k % s.w.length];
  const tiles = useMemo(() => { const l = [...w].map((c, i) => ({ c, i })); let h = w.length * 7 + k + 3; for (let i = l.length - 1; i > 0; i--) { h = (h * 31 + 17) % 9973; const j = h % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; }, [w, k]);
  const done = got.length === w.length, next = () => { setK(k + 1); setGot([]); };
  return <section className="mt-8" data-letters><label className="text-lg">הפרשה<select value={id} onChange={(e) => { setId(e.target.value); setK(0); setGot([]); }} className="ms-3 min-h-12 rounded-lg border border-line bg-bg px-3">{sets.map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</select></label>
    <p className="mt-6 text-xl">מרכיבים את המילה. האות הראשונה היא <b className="font-serif text-3xl text-gold">{w[0]}</b>, ובמילה {w.length} אותיות.</p>
    <p className="sr-only" aria-live="polite">{got.map((i) => w[i]).join("") || "עוד לא נבחרו אותיות"}</p>
    <p className="mt-4 flex min-h-20 flex-wrap gap-2" aria-hidden>{[...w].map((_, i) => <span key={i} aria-hidden className="grid h-16 w-14 place-items-center rounded-lg border-2 border-line font-serif text-4xl font-bold">{got[i] !== undefined ? w[got[i]] : ""}</span>)}</p>
    <div className="mt-4 flex flex-wrap gap-2">{tiles.map((t) => <button key={t.i} type="button" disabled={got.includes(t.i)} data-letter={t.c} onClick={() => { if (w[got.length] === t.c) { setGot([...got, t.i]); setMiss(-1); } else setMiss(t.i); }} className={`h-16 w-14 rounded-lg bg-accent font-serif text-4xl font-bold text-bg disabled:opacity-25 ${miss === t.i ? "outline outline-4 outline-gold" : ""}`}>{t.c}</button>)}</div>
    <p role="status" className="mt-4 min-h-8 text-xl">{done ? `יפה! המילה היא ״${w}״.` : miss >= 0 ? "לא האות הזאת. נסו אחרת." : ""}</p><button type="button" className="btn btn-2" onClick={next}>{done ? "למילה הבאה" : "מילה אחרת"}</button></section>;
}
/** תיבת נח: אורך, רוחב, גובה, קומות ומי גר איפה */
const TARGET = { l: 300, w: 50, h: 30 };
export function Noah({ art }: { art: Record<string, string> }) {
  const [v, setV] = useState({ l: 100, w: 20, h: 10 }), [f, setF] = useState<Record<string, number>>({});
  const ok = v.l === TARGET.l && v.w === TARGET.w && v.h === TARGET.h, W: [string, string, number][] = [["people", "נח ומשפחתו", 3], ["lion", "החיות", 2], ["pot", "הפסולת", 1]], good = W.every(([a, , n]) => f[a] === n);
  const hint = (k: keyof typeof v) => (v[k] === TARGET[k] ? "בדיוק" : v[k] < TARGET[k] ? "צריך עוד" : "יותר מדי");
  return <section className="mt-8" data-noah><h2 className="font-serif text-3xl font-bold">בונים לפי המידות</h2><p className="mt-2 max-w-2xl text-lg">נח קיבל מידות מדויקות באמות. נסו למצוא אותן. אמה היא בערך חצי מטר.</p>
    <svg viewBox="0 0 700 210" className="mt-5 w-full max-w-3xl" role="img" aria-label={`תיבה באורך ${v.l}, ברוחב ${v.w} ובגובה ${v.h} אמות`}><path d="M0 190H700" stroke="currentColor" strokeOpacity=".4" /><g transform={`translate(${350 - v.l * 0.8} ${190 - v.h * 3})`}><rect width={v.l * 1.6} height={v.h * 3} rx="4" fill="#9a6a3c" />{[1, 2].map((i) => <path key={i} d={`M0 ${v.h * i}H${v.l * 1.6}`} stroke="#4e331a" strokeWidth="2" />)}<path d={`M0 0l${v.w * 0.7} -${v.w * 0.7}H${v.l * 1.6 - v.w * 0.3}L${v.l * 1.6} 0Z`} fill="#b98450" /></g></svg>
    <div className="mt-3 grid gap-5 sm:grid-cols-3">{([["l", "אורך", 400, 50], ["w", "רוחב", 100, 10], ["h", "גובה", 50, 5]] as const).map(([k, t, max, st]) => <label key={k} className="text-xl">{t}: <b>{v[k]}</b> אמה<input type="range" min={st} max={max} step={st} value={v[k]} onChange={(e) => setV({ ...v, [k]: +e.target.value })} className="mt-1 block w-full accent-[var(--accent)]" /><span role="status" className="text-muted">{hint(k)}</span></label>)}</div>
    {ok && <p role="status" className="mt-4 text-2xl font-bold text-gold">זו התיבה! שלוש מאות על חמישים על שלושים. (בראשית ו, טו)</p>}
    <h2 className="mt-10 font-serif text-3xl font-bold">מי גר באיזו קומה?</h2><p className="mt-2 max-w-2xl text-lg">בתיבה היו שלוש קומות: תחתיים, שניים ושלישיים. חז״ל סיפרו מי היה בכל אחת.</p>
    <div className="mt-4 grid gap-6 sm:grid-cols-3">{W.map(([a, t]) => <fieldset key={a} className="border-t border-line pt-3"><legend className="pe-3 text-xl font-bold">{t}</legend><Pic h={art[a]} />{[3, 2, 1].map((n) => <label key={n} className="flex min-h-11 items-center gap-3 text-lg"><input type="radio" name={a} checked={f[a] === n} onChange={() => setF({ ...f, [a]: n })} className="h-5 w-5" />{["", "למטה", "באמצע", "למעלה"][n]}</label>)}</fieldset>)}</div>
    <p role="status" className="mt-4 min-h-8 text-xl">{Object.keys(f).length < 3 ? "" : good ? "נכון. כך אמרו בגמרא, סנהדרין קח, ב." : "עוד לא. חשבו: איפה הכי יבש, ומה לא נעים להריח?"}</p></section>;
}
/** סל המצוות של היום */
const store = createLocalStore<Record<string, string[]>>("sefer:kid-basket", {}, (r) => (r && typeof r === "object" && !Array.isArray(r) ? (Object.fromEntries(Object.entries(r as Record<string, unknown>).filter(([, v]) => Array.isArray(v)).slice(-60)) as Record<string, string[]>) : {}));
export function Basket({ items }: { items: { id: string; t: string; art: string }[] }) {
  const iso = useClientValue(() => todayIso(), ""), all = store.use(), on = all[iso] ?? [], week = Object.entries(all).filter(([d]) => iso && day(iso) - day(d) < 7 && day(iso) >= day(d)).reduce((n, [, l]) => n + l.length, 0);
  const flip = (id: string) => store.set((m) => { const l = m[iso] ?? []; return { ...m, [iso]: l.includes(id) ? l.filter((x) => x !== id) : [...l, id] }; });
  return <section className="mt-8" data-basket><p role="status" className="text-2xl font-bold">{on.length ? `בסל של היום: ${on.length}` : "הסל של היום עוד ריק."} <span className="font-normal text-muted">בשבוע האחרון: {week}</span></p>
    <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">{items.map((x) => <li key={x.id}><button type="button" disabled={!iso} aria-pressed={on.includes(x.id)} onClick={() => flip(x.id)} className="flex h-full w-full flex-col items-center gap-2 rounded-2xl border-2 border-line p-4 text-lg aria-pressed:border-gold aria-pressed:font-bold"><Pic h={x.art} />{x.t}{on.includes(x.id) && <span className="text-gold">בסל</span>}</button></li>)}</ul><p className="mt-5 text-muted">הסל מתרוקן בחצות, והספירה נשארת במכשיר הזה בלבד.</p></section>;
}
