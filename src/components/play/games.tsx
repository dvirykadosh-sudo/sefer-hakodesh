"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { rng, shuffle } from "@/lib/puzzles";

const BTN = "press inline-flex min-h-12 items-center rounded-lg border border-line bg-surface px-5 font-semibold hover:border-accent aria-pressed:border-accent aria-pressed:text-accent";
const GO = "press min-h-12 rounded-lg bg-accent px-6 font-semibold text-bg";
export const PICS: [string, string][] = [["garden", "גן עדן"], ["noach", "תיבת נח"], ["ladder", "סולם יעקב"], ["basket", "התיבה ביאור"], ["sea", "ים סוף"], ["sinai", "הר סיני"], ["tents", "מחנה ישראל"], ["sukkah", "סוכה"], ["chanukah", "חנוכה"]];

/** פאזל: נוגעים בשני חלקים והם מתחלפים */
export function Jigsaw() {
  const [pic, setPic] = useState(1), [n, setN] = useState(3), [tiles, setTiles] = useState<number[]>([]), [sel, setSel] = useState<number | null>(null), [moves, setMoves] = useState(0);
  const cols = n + 1, total = cols * n, done = tiles.length === total && tiles.every((t, i) => t === i);
  const start = (p = pic, size = n) => { const list = Array.from({ length: (size + 1) * size }, (_, i) => i); let t = shuffle(list, Math.random); if (t.every((x, i) => x === i)) t = [...t].reverse(); setPic(p); setN(size); setTiles(t); setSel(null); setMoves(0); };
  const tap = (i: number) => { if (done) return; if (sel === null) return setSel(i); if (sel !== i) { const t = [...tiles]; [t[sel], t[i]] = [t[i], t[sel]]; setTiles(t); setMoves(moves + 1); } setSel(null); };
  const [name, he] = PICS[pic];
  return (
    <section aria-labelledby="g-j" data-jigsaw>
      <h2 id="g-j" className="font-serif text-4xl font-bold">פאזל</h2><p className="mt-2 text-lg">נוגעים בשני חלקים, והם מתחלפים.</p>
      <ul className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-9">{PICS.map(([id, t], i) => <li key={id}><button type="button" className="land-btn press w-full text-sm" aria-pressed={pic === i} onClick={() => start(i)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/scenes/${id}-s.webp`} alt="" width={800} height={450} loading="lazy" /><span>{t}</span></button></li>)}</ul>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="כמה חלקים?">{[[2, "קל"], [3, "בינוני"], [5, "קשה"]].map(([s, t]) => <button key={s} type="button" className={BTN} aria-pressed={n === s} onClick={() => start(pic, Number(s))}>{t}: {(Number(s) + 1) * Number(s)} חלקים</button>)}</div>
      {tiles.length > 0 ? <div dir="ltr" className="jig mt-5" data-done={done || undefined} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>{tiles.map((t, i) => <button key={i} type="button" aria-pressed={sel === i} aria-label={`מקום ${i + 1}, חלק ${t + 1}${t === i ? ", במקומו" : ""}`} onClick={() => tap(i)} style={{ backgroundImage: `url(/scenes/${name}.webp)`, backgroundSize: `${cols * 100}% ${n * 100}%`, backgroundPosition: `${((t % cols) / (cols - 1)) * 100}% ${(Math.floor(t / cols) / (n - 1)) * 100}%` }} />)}</div>
        : <button type="button" className={`${GO} mt-5`} onClick={() => start()}>מתחילים</button>}
      <p role="status" className="mt-3 min-h-8 text-xl font-semibold">{done ? `כל הכבוד! ${he} מוכן, ב-${moves} החלפות.` : ""}</p>
    </section>
  );
}

const W = 11, HH = 9;
/** מבוך: עץ פורש בחיפוש לעומק, ולכן תמיד יש דרך אחת */
export function mazeOf(seed: string): Set<string> {
  const r = rng(seed), open = new Set<string>(), seen = new Set(["0,0"]), st: [number, number][] = [[0, 0]];
  while (st.length) {
    const [x, y] = st[st.length - 1];
    const next = shuffle([[1, 0], [-1, 0], [0, 1], [0, -1]] as [number, number][], r).map(([a, b]) => [x + a, y + b] as [number, number]).find(([a, b]) => a >= 0 && b >= 0 && a < W && b < HH && !seen.has(`${a},${b}`));
    if (!next) { st.pop(); continue; }
    seen.add(next.join()); open.add(`${x},${y}|${next}`); open.add(`${next}|${x},${y}`); st.push(next);
  }
  return open;
}
export function Maze() {
  const [seed, setSeed] = useState(1), [at, setAt] = useState<[number, number]>([0, 0]), [path, setPath] = useState<string[]>(["0,0"]);
  const open = useMemo(() => mazeOf(`sea${seed}`), [seed]), box = useRef<HTMLDivElement>(null), done = at[0] === W - 1 && at[1] === HH - 1;
  const go = (dx: number, dy: number) => { const to: [number, number] = [at[0] + dx, at[1] + dy]; if (done || !open.has(`${at}|${to}`)) return; setAt(to); setPath((p) => (p[p.length - 2] === to.join() ? p.slice(0, -1) : [...p, to.join()])); };
  const again = () => { setSeed(seed + 1); setAt([0, 0]); setPath(["0,0"]); box.current?.focus(); };
  const S = 40, c = (n: number) => n * S + S / 2 + 4;
  // הציור מראה את ההתחלה מימין, ולכן ציר x הפוך: ימינה מקטין
  const px = (n: number) => (W - 1 - n) * S + S / 2 + 4;
  const walls = []; for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) { const L = (W - 1 - x) * S + 4, T = y * S + 4; if (x < W - 1 && !open.has(`${x},${y}|${x + 1},${y}`)) walls.push(`M${L} ${T}v${S}`); if (y < HH - 1 && !open.has(`${x},${y}|${x},${y + 1}`)) walls.push(`M${L} ${T + S}h${S}`); }
  return (
    <section aria-labelledby="g-m" data-maze={done ? "done" : "run"}>
      <h2 id="g-m" className="font-serif text-4xl font-bold">הדרך אל ים סוף</h2><p className="mt-2 text-lg">עוזרים לבני ישראל להגיע ממצרים אל הים, בחצים או במקלדת.</p>
      <div ref={box} tabIndex={0} role="application" aria-label="מבוך. זזים במקשי החצים" className="maze mt-4" onKeyDown={(e) => { const d = ({ ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [1, 0], ArrowRight: [-1, 0] } as Record<string, number[]>)[e.key]; if (d) { e.preventDefault(); go(d[0], d[1]); } }}>
        <svg viewBox={`0 0 ${W * S + 8} ${HH * S + 8}`} aria-hidden><rect x={4} y={(HH - 1) * S + 4} width={S} height={S} fill="#3d7fb0" /><path d={`M4 ${HH * S - 12}q10-9 20 0t20 0`} stroke="#fff" strokeWidth="3" fill="none" />
          <polyline points={path.map((p) => { const [x, y] = p.split(",").map(Number); return `${px(x)},${c(y)}`; }).join(" ")} fill="none" stroke="#d98b2f" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" opacity=".55" />
          <path d={walls.join("")} stroke="#5a3617" strokeWidth="5" strokeLinecap="round" fill="none" /><rect x="4" y="4" width={W * S} height={HH * S} fill="none" stroke="#5a3617" strokeWidth="6" />
          <g transform={`translate(${px(at[0])} ${c(at[1])})`}><path d="M-13 12L0-14L13 12Z" fill="#8c2f22" /><path d="M-4 12L0-2L4 12Z" fill="#2a1709" /></g></svg>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">{([["ימינה", -1, 0], ["למעלה", 0, -1], ["למטה", 0, 1], ["שמאלה", 1, 0]] as [string, number, number][]).map(([t, a, b]) => <button key={t} type="button" className={BTN} onClick={() => go(a, b)}>{t}</button>)}<button type="button" className={BTN} onClick={again}>מבוך חדש</button></div>
      <p role="status" className="mt-3 min-h-8 text-xl font-semibold">{done ? "הגעתם אל הים! ״ובני ישראל הלכו ביבשה בתוך הים״." : ""}</p>
    </section>
  );
}

const SETS: { t: string; ask: string; href: string; src: string; l: string[] }[] = [
  { t: "ששת ימי בראשית", ask: "מה נברא קודם?", href: "/study/Genesis.1", src: "בראשית א׳", l: ["אור", "רקיע השמיים", "יבשה, עשב ועצים", "שמש, ירח וכוכבים", "דגים ועופות", "חיות ואדם", "שבת"] },
  { t: "עשר המכות", ask: "מה הייתה המכה הבאה?", href: "/study/Exodus.7", src: "שמות ז׳ עד י״ב", l: ["דם", "צפרדע", "כינים", "ערוב", "דבר", "שחין", "ברד", "ארבה", "חושך", "מכת בכורות"] },
  { t: "בגדי הכהן הגדול", ask: "מה משה הלביש את אהרן אחר כך?", href: "/study/Leviticus.8.7", src: "ויקרא ח׳, ז׳ עד ט׳", l: ["כתונת", "אבנט", "מעיל", "אפוד", "חושן", "מצנפת", "ציץ הזהב"] },
  { t: "בני יעקב לפי הלידה", ask: "מי נולד אחר כך?", href: "/study/Genesis.29", src: "בראשית כ״ט, ל׳ ול״ה", l: ["ראובן", "שמעון", "לוי", "יהודה", "דן", "נפתלי", "גד", "אשר", "יששכר", "זבולון", "יוסף", "בנימין"] },
  { t: "סימני ליל הסדר", ask: "מה עושים אחר כך?", href: "/gates/seder", src: "סימני הסדר", l: ["קדש", "ורחץ", "כרפס", "יחץ", "מגיד", "רחצה", "מוציא", "מצה", "מרור", "כורך", "שולחן עורך", "צפון", "ברך", "הלל", "נרצה"] },
  { t: "חודשי השנה מניסן", ask: "איזה חודש בא אחר כך?", href: "/year", src: "מעגל השנה", l: ["ניסן", "אייר", "סיוון", "תמוז", "אב", "אלול", "תשרי", "מרחשוון", "כסלו", "טבת", "שבט", "אדר"] },
];
/** מה קודם למה: בוחרים לפי הסדר */
export function OrderGame() {
  const [k, setK] = useState(0), [mix, setMix] = useState<string[]>([]), [ok, setOk] = useState<string[]>([]), [bad, setBad] = useState("");
  const s = SETS[k], done = ok.length === s.l.length;
  const start = (i: number) => { setK(i); setMix(shuffle(s && SETS[i].l, Math.random)); setOk([]); setBad(""); };
  return (
    <section aria-labelledby="g-o" data-order={ok.length}>
      <h2 id="g-o" className="font-serif text-4xl font-bold">מה קודם למה?</h2>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="נושא">{SETS.map((x, i) => <button key={x.t} type="button" className={BTN} aria-pressed={mix.length > 0 && k === i} onClick={() => start(i)}>{x.t}</button>)}</div>
      {mix.length > 0 && <><p className="mt-5 font-serif text-2xl font-bold">{ok.length ? s.ask : "מה הראשון?"}</p>
        <div className="mt-3 flex flex-wrap gap-2">{mix.filter((m) => !ok.includes(m)).map((m) => <button key={m} type="button" className={`${BTN} text-lg`} onClick={() => { if (s.l[ok.length] === m) { setOk([...ok, m]); setBad(""); } else setBad(m); }}>{m}</button>)}</div>
        <p role="status" className="mt-3 min-h-8 text-xl font-semibold">{done ? "הכול במקום! כל הכבוד." : bad ? `עוד לא ${bad}. נסו שוב.` : ""}</p>
        <ol className="mt-3 flex flex-wrap gap-2 text-lg">{ok.map((m, i) => <li key={m} className="rounded-lg bg-accent-soft px-4 py-2"><b>{i + 1}.</b> {m}</li>)}</ol>
        <Link href={s.href} className="mt-2 inline-flex min-h-11 items-center text-accent underline underline-offset-4">המקור: {s.src}</Link></>}
    </section>
  );
}

/** האבנים לפי שמות כ״ח, והשבטים, הצבעים והסמלים לפי במדבר רבה ב׳, ז׳ */
export const STONES: { s: string; t: string; c: string; col: string; sign: string }[] = [
  ["אודם", "ראובן", "linear-gradient(135deg,#e2473f,#8d1119)", "אדום", "דודאים"], ["פטדה", "שמעון", "linear-gradient(135deg,#5fc07a,#125c33)", "ירוק", "העיר שכם"], ["ברקת", "לוי", "linear-gradient(135deg,#f4f1ea 33%,#17161b 33% 66%,#b3202a 66%)", "שליש לבן, שליש שחור ושליש אדום", "אורים ותומים"],
  ["נופך", "יהודה", "linear-gradient(135deg,#9ed4f5,#3d87c4)", "כמין שמיים", "אריה"], ["ספיר", "יששכר", "linear-gradient(135deg,#2c3c86,#070d2b)", "שחור הדומה לכחול", "שמש וירח"], ["יהלום", "זבולון", "linear-gradient(135deg,#ffffff,#c7d5e4)", "לבן", "ספינה"],
  ["לשם", "דן", "linear-gradient(135deg,#3c55a8,#111c4c)", "דומה לספיר", "נחש"], ["שבו", "גד", "repeating-linear-gradient(125deg,#e8e6e2 0 9px,#3b3a40 9px 17px)", "שחור ולבן מעורבים", "מחנה"], ["אחלמה", "נפתלי", "linear-gradient(135deg,#c9738f,#7b2c4c)", "יין צלול שאדמימותו אינה עזה", "איילה"],
  ["תרשיש", "אשר", "linear-gradient(135deg,#8fd6cf,#23786f)", "אבן יקרה שהנשים מתקשטות בה", "אילן זית"], ["שוהם", "יוסף", "linear-gradient(135deg,#3b3942,#050507)", "שחור עד מאוד", "מצרים. לאפרים שור ולמנשה ראם"], ["ישפה", "בנימין", "conic-gradient(#d3473e,#e3a13a,#5fa85a,#3d87c4,#3d3a8a,#93457c,#d3473e)", "דומה לכל הצבעים", "זאב"],
].map(([s, t, c, col, sign]) => ({ s, t, c, col, sign }));
export function Choshen() {
  const [i, setI] = useState(3), x = STONES[i];
  return (
    <div className="mt-8 grid items-start gap-10 lg:grid-cols-2" data-choshen>
      <div className="choshen" role="group" aria-label="אבני החושן, ארבעה טורים">{STONES.map((s, k) => <button key={s.s} type="button" aria-pressed={i === k} onClick={() => setI(k)}><i aria-hidden style={{ background: s.c }} /><span>{s.s}</span></button>)}</div>
      <div aria-live="polite"><p className="text-lg text-muted">האבן של שבט</p><h2 className="font-serif text-6xl font-bold">{x.t}</h2>
        <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-xl"><dt className="text-muted">אבן</dt><dd className="font-serif font-bold">{x.s}</dd><dt className="text-muted">צבע הדגל</dt><dd>{x.col}</dd><dt className="text-muted">על הדגל</dt><dd>{x.sign}</dd></dl></div>
    </div>
  );
}

/** רעש רקע שנוצר בדפדפן: גשם, מדורה או ערב */
export function Ambience() {
  const [on, setOn] = useState(""), ctx = useRef<AudioContext | null>(null);
  const stop = () => { void ctx.current?.close(); ctx.current = null; };
  useEffect(() => stop, []);
  const play = (id: string) => {
    stop(); if (on === id) return setOn("");
    const a = (ctx.current = new AudioContext()), len = a.sampleRate * 4, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0); let b = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b = (b + 0.02 * w) / 1.02; d[i] = id === "rain" ? w * 0.22 + b * 1.2 : id === "fire" ? b * 2.4 + (Math.random() < 0.00025 ? w * 3 : 0) : b * 1.6; }
    if (id === "fire") for (let i = 1; i < len; i++) if (Math.abs(d[i - 1]) > 0.35) d[i] += d[i - 1] * 0.82 * (Math.random() * 2 - 1);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = buf; s.loop = true; f.type = "lowpass"; f.frequency.value = id === "rain" ? 5200 : id === "fire" ? 2600 : 600; g.gain.setValueAtTime(0, a.currentTime); g.gain.linearRampToValueAtTime(0.22, a.currentTime + 1.5); s.connect(f).connect(g).connect(a.destination); s.start();
    if (id === "night") { const o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(), og = a.createGain(); o.frequency.value = 4100; l.type = "square"; l.frequency.value = 2.3; lg.gain.value = 0.006; og.gain.value = 0.006; l.connect(lg).connect(og.gain); o.connect(og).connect(a.destination); o.start(); l.start(); }
    setOn(id);
  };
  return <div className="flex flex-wrap gap-2" role="group" aria-label="צליל רקע" data-ambience={on}>{[["rain", "גשם"], ["fire", "אש"], ["night", "ערב"]].map(([id, t]) => <button key={id} type="button" aria-pressed={on === id} className={BTN} onClick={() => play(id)}>{t}</button>)}</div>;
}
