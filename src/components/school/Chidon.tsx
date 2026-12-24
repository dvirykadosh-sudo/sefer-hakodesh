"use client";

import { useState } from "react";
import { shuffle } from "@/lib/puzzles";
import { createLocalStore } from "@/lib/local-store";

export interface PoolVerse { x: string; book: string; ref: string; par?: string }
interface Q { ask: string; verse: string; ok: string; opts: string[]; ref: string }
const best = createLocalStore<number>("sefer:chidon-best", 0);
const LEN = 10;

function make(pool: PoolVerse[], facts: [string, string, string][]): Q[] {
  const r = Math.random;
  const books = [...new Set(pool.map((p) => p.book))], pars = [...new Set(pool.flatMap((p) => p.par ?? []))];
  const vs = shuffle(pool, r);
  const four = (ok: string, from: string[]) => shuffle([ok, ...shuffle(from.filter((x) => x !== ok), r).slice(0, 3)], r);
  const out: Q[] = [];
  for (const v of vs) {
    if (out.length === 6) break;
    if (v.par && out.length % 2) { out.push({ ask: "באיזו פרשה הפסוק?", verse: v.x, ok: v.par, opts: four(v.par, pars), ref: v.ref }); continue; }
    out.push({ ask: "באיזה ספר הפסוק?", verse: v.x, ok: v.book, opts: four(v.book, books), ref: v.ref });
  }
  for (const [q, a, par] of shuffle(facts, r).slice(0, LEN - out.length)) {
    // המסיחים באים מאותה פרשה ואחר כך מכל השאר, ובאורך דומה
    // לשאלת "כמה" מציעים רק תשובות של "כמה", לשאלת "מי" רק של "מי", וכן הלאה
    const kind = (x: string) => x.split(" ")[0].replace(/^(ל|ב|מ|את )?(?=איזה|איזו|מי$|כמה)/, "");
    const other = facts.filter((f) => f[1] !== a);
    const same = other.filter((f) => kind(f[0]) === kind(q));
    const near = new Set(same.map((f) => f[1])).size >= 3 ? same : other.filter((f) => Math.abs(f[1].length - a.length) < 6);
    out.push({ ask: q, verse: "", ok: a, opts: four(a, [...new Set(near.map((f) => f[1]))]), ref: `פרשת ${par}` });
  }
  return shuffle(out, r);
}

/** חידון של עשר שאלות. התשובות מגיעות מהפסוקים עצמם ומשאלות הפרשה */
export default function Chidon({ pool, facts, teams = false }: { pool: PoolVerse[]; facts: [string, string, string][]; /** שתי קבוצות לסירוגין, למסך הכיתה */ teams?: boolean }) {
  const [qs, setQs] = useState<Q[] | null>(null);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [team, setTeam] = useState([0, 0]);
  const top = best.use();
  const start = () => { setQs(make(pool, facts)); setI(0); setPick(null); setScore(0); setTeam([0, 0]); };
  const btn = "press inline-flex min-h-12 items-center rounded-lg bg-accent px-6 font-semibold text-bg";
  if (!qs) return <div><button type="button" className={btn} onClick={start} data-chidon-start>להתחיל חידון</button>{!teams && top > 0 && <p className="mt-3 text-muted">השיא שלכם: {top} מתוך {LEN}</p>}</div>;
  if (i >= qs.length && teams) return <div role="status"><p className="font-serif text-4xl font-bold">{team[0] === team[1] ? "תיקו!" : `ניצחה קבוצה ${team[0] > team[1] ? "א" : "ב"}`}</p><p className="mt-2 text-2xl">קבוצה א: {team[0]}. קבוצה ב: {team[1]}.</p><button type="button" className={`${btn} mt-5`} onClick={start}>משחק חדש</button></div>;
  if (i >= qs.length) return <div role="status"><p className="font-serif text-4xl font-bold">{score} מתוך {LEN}</p><p className="mt-2 text-lg text-muted">{score === LEN ? "מושלם! כל התשובות נכונות." : score >= 7 ? "יפה מאוד. עוד סיבוב?" : "כל טעות היא הזדמנות לפתוח את הפרק."}</p><button type="button" className={`${btn} mt-5`} onClick={start}>חידון חדש</button></div>;
  const q = qs[i];
  const choose = (o: string) => { if (pick) return; setPick(o); if (o !== q.ok) return; setScore((s) => s + 1); setTeam((t) => t.map((x, k) => (k === i % 2 ? x + 1 : x))); };
  const next = () => { if (!teams && i + 1 === qs.length && score > top) best.set(score); setPick(null); setI(i + 1); };
  return (
    <div data-chidon>
      <p className="text-muted">שאלה {i + 1} מתוך {LEN}</p>
      {teams && <p className="mt-2 text-2xl" data-teams><b>תור קבוצה {i % 2 ? "ב" : "א"}</b> <span className="text-muted">א: {team[0]}, ב: {team[1]}</span></p>}
      {q.verse && <blockquote className="text-source mt-3">{q.verse}</blockquote>}
      <p className="mt-3 font-serif text-2xl font-bold">{q.ask}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {q.opts.map((o) => { const right = pick && o === q.ok, wrong = pick === o && o !== q.ok; return <button key={o} type="button" onClick={() => choose(o)} aria-disabled={!!pick} className={`press min-h-14 rounded-lg border-2 px-4 py-3 text-start text-lg ${right ? "border-accent bg-accent-soft font-bold" : wrong ? "border-dashed border-muted line-through" : "border-line hover:border-accent"}`} data-opt={o === q.ok ? "1" : "0"}>{o}</button>; })}
      </div>
      <div className="mt-4 min-h-24" aria-live="polite">{pick && <><p className="text-lg"><b>{pick === q.ok ? "נכון!" : `לא הפעם. התשובה: ${q.ok}.`}</b> <span className="text-muted">{q.ref}</span></p><button type="button" className={`${btn} mt-3`} onClick={next} data-chidon-next>{i + 1 === qs.length ? "לתוצאה" : "לשאלה הבאה"}</button></>}</div>
    </div>
  );
}
