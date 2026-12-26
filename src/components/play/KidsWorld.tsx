"use client";
/* eslint-disable @next/next/no-img-element */

import { sure } from "@/lib/sure";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ART } from "@/data/kid-art";
import { artName, LETTERS } from "@/lib/kid-words";
import { kidsStore } from "@/lib/kids-store";
import { hebrewVoice, speakSequence } from "@/lib/browser-tools";
import { todayIso } from "@/lib/progress-date";

export interface Stop { id: string; he: string; book: string; mo: string }
const Pic = ({ a, label }: { a: string; label?: string }) => <svg viewBox="0 0 100 100" className="k-art" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} dangerouslySetInnerHTML={{ __html: ART[a] }} />;
const say = (t: string) => { if (hebrewVoice()) speakSequence([{ id: 0, text: t }], 0.85, () => {}, {}); };

/* ── לוח המסע ── */
function Board({ stops }: { stops: Stop[] }) {
  const read = kidsStore.use().read, at = stops.findIndex((s) => !read.includes(s.id));
  return <ol className="kw-road">{stops.map((s, i) => <li key={s.id} data-done={read.includes(s.id) || undefined} data-now={i === at || undefined} data-book={i && stops[i - 1].book === s.book ? undefined : s.book}><Link href={`/kids/${s.id}`}><Pic a={s.mo} /><b>{s.he}</b></Link></li>)}</ol>;
}
/* ── אלבום, גינה ותעודות ── */
function Album({ stops }: { stops: Stop[] }) {
  const k = kidsStore.use(), books = [...new Set(stops.map((s) => s.book))], [name, setName] = useState(""), [cert, setCert] = useState("");
  return <div>
    <p className="kw-say">{k.read.length ? `באלבום ${k.read.filter((r) => stops.some((s) => s.id === r)).length} מדבקות מתוך ${stops.length}.` : "קוראים סיפור עד הסוף, והמדבקה שלו נדבקת כאן."}</p>
    {books.map((b) => { const l = stops.filter((s) => s.book === b), all = l.every((s) => k.read.includes(s.id)); return <section key={b} className="mt-8"><h3 className="kw-h">{b} {all && <button type="button" className="kw-b" onClick={() => setCert(b)}>תעודה</button>}</h3><ul className="kw-al">{l.map((s) => <li key={s.id} data-on={k.read.includes(s.id) || undefined}><Link href={`/kids/${s.id}`}><Pic a={s.mo} /><span>{s.he}<i className="sr-only">{k.read.includes(s.id) ? ", יש מדבקה" : ", עוד אין מדבקה"}</i></span></Link></li>)}</ul></section>; })}
    {cert && <section className="kw-cert" data-cert><p>תעודה</p><h3>סיום סיפורי ספר {cert}</h3><label className="no-print">השם שלי <input value={name} maxLength={30} onChange={(e) => setName(e.target.value)} /></label><p className="kw-cn">{name || "\u00a0"}</p><p>קרא או קראה את כל הסיפורים. חזק ונתחזק!</p><div className="kw-ca">{stops.filter((s) => s.book === cert).slice(0, 6).map((s) => <Pic key={s.id} a={s.mo} />)}</div><button type="button" className="kw-b no-print" onClick={() => print()}>הדפסה</button></section>}
  </div>;
}
function Garden() {
  const d = kidsStore.use().days, C = ["#e7859a", "#f3cf62", "#8fb7e0", "#e08b45", "#b48ac0"];
  return <div><p className="kw-say">{d.length ? `${d.length === 1 ? "פרח אחד" : `${d.length} פרחים`} בגינה. על כל יום של סיפור צומח פרח.` : "קראו סיפור היום, והפרח הראשון יצמח."}</p><svg viewBox="0 0 800 320" className="kw-gar" role="img" aria-label={`גינה עם ${d.length} פרחים`}><rect width="800" height="320" rx="24" fill="#cfe7f3" /><path d="M0 210Q200 160 400 205T800 190V296a24 24 0 0 1-24 24H24a24 24 0 0 1-24-24Z" fill="#8fb768" />{d.slice(-60).map((q, i) => { const x = 40 + ((i * 97) % 720), y = 225 + ((i * 53) % 75), h = 34 + (i % 4) * 9; return <g key={q} className="kw-fl" style={{ animationDelay: `${(i % 12) * 60}ms` }}><path d={`M${x} ${y}v-${h}`} stroke="#4d7a35" strokeWidth="4" /><ellipse cx={x + 8} cy={y - 14} rx="9" ry="4" fill="#4d7a35" transform={`rotate(-30 ${x + 8} ${y - 14})`} />{[0, 1, 2, 3, 4].map((p) => <circle key={p} cx={x + 10 * Math.cos((p * 2 * Math.PI) / 5)} cy={y - h + 10 * Math.sin((p * 2 * Math.PI) / 5)} r="8" fill={C[i % 5]} />)}<circle cx={x} cy={y - h} r="6" fill="#fff6d6" /></g>; })}</svg></div>;
}
/* ── תיבת נח ── */
const ANIMALS = ["lion", "sheep", "camel", "cow", "donkey", "frog", "bird", "dove"];
function Ark() {
  const [inn, setIn] = useState<string[]>([]), [drag, setDrag] = useState<{ a: string; x: number; y: number } | null>(null), ark = useRef<HTMLDivElement>(null);
  const put = (a: string) => { setIn((l) => (l.includes(a) ? l : [...l, a])); say(artName(a)); };
  return <div className="kw-ark" onPointerMove={(e) => drag && setDrag({ ...drag, x: e.clientX, y: e.clientY })} onPointerUp={(e) => { if (!drag) return; const r = ark.current!.getBoundingClientRect(); if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) put(drag.a); setDrag(null); }}>
    <p className="kw-say" role="status">{inn.length === ANIMALS.length ? "כולם בפנים. הגשם יכול להתחיל!" : `גוררים חיה אל התיבה, או לוחצים עליה. ${inn.length} מתוך ${ANIMALS.length} כבר נכנסו.`}</p>
    <div ref={ark} className="kw-boat" data-full={inn.length === ANIMALS.length || undefined}><Pic a="ark" label="תיבת נח" /><ul>{inn.map((a) => <li key={a}><Pic a={a} label={artName(a)} /></li>)}</ul></div>
    <div className="kw-an">{ANIMALS.filter((a) => !inn.includes(a)).map((a) => <button key={a} type="button" aria-label={artName(a)} onClick={() => put(a)} onPointerDown={(e) => { if (e.pointerType !== "mouse" || e.button === 0) setDrag({ a, x: e.clientX, y: e.clientY }); }} style={drag?.a === a ? { opacity: 0.25 } : undefined}><Pic a={a} /></button>)}</div>
    {drag && <span className="kw-dr" style={{ left: drag.x, top: drag.y }}><Pic a={drag.a} /></span>}
    {inn.length > 0 && <button type="button" className="kw-b mt-5" onClick={() => setIn([])}>מהתחלה</button>}
  </div>;
}
/* ── בניית המשכן ── */
const PARTS: [string, string, string, React.ReactNode][] = [
  ["קרשים", "קירות מעצי שיטים מצופים זהב", "Exodus.26.15", <g key="a">{Array.from({ length: 12 }, (_, i) => <rect key={i} x={250 + i * 30} y="120" width="28" height="150" fill="#a87a35" stroke="#5f4216" />)}</g>],
  ["יריעות", "עשר יריעות תכלת, ארגמן ותולעת שני", "Exodus.26.1", <path key="b" d="M236 126 260 92H600L624 126Z" fill="#4a78b5" stroke="#24446e" strokeWidth="3" />],
  ["ארון", "בקודש הקודשים, ובו הלוחות", "Exodus.25.10", <g key="c" transform="translate(262 196) scale(.7)" dangerouslySetInnerHTML={{ __html: ART.arkholy }} />],
  ["פרוכת", "מבדילה בין הקודש לקודש הקודשים", "Exodus.26.31", <path key="d" d="M348 128h16c-6 40 6 100 0 142h-16c6-42-6-102 0-142Z" fill="#8c3b63" stroke="#4f1c36" strokeWidth="2" />],
  ["שולחן", "לחם הפנים, שתים עשרה חלות", "Exodus.25.23", <g key="e"><rect x="384" y="226" width="62" height="7" fill="#c8913c" stroke="#7a5520" /><path d="M390 233v34M440 233v34" stroke="#7a5520" strokeWidth="5" /><path d="M394 226v-24M436 226v-24" stroke="#7a5520" strokeWidth="2" />{[0, 1, 2, 3].map((i) => <rect key={i} x="396" y={219 - i * 7} width="38" height="6" rx="3" fill="#e2b368" stroke="#7a5520" />)}</g>],
  ["מנורה", "זהב טהור, שבעה נרות", "Exodus.25.31", <g key="f" transform="translate(455 196) scale(.72)" dangerouslySetInnerHTML={{ __html: ART.menorah }} />],
  ["מזבח הזהב", "לקטורת, לפני הפרוכת", "Exodus.30.1", <path key="g" d="M548 268v-36h30v36ZM545 232l3-8 5 8M573 232l5-8 3 8" fill="#dba850" stroke="#7a5520" strokeWidth="2" />],
  ["כיור", "נחושת, לרחיצת ידיים ורגליים", "Exodus.30.18", <g key="h"><path d="M660 236h50c0 18-10 24-25 24s-25-6-25-24Z" fill="#b8703a" stroke="#5f3414" strokeWidth="2" /><path d="M676 260l-6 14h30l-6-14" fill="#b8703a" stroke="#5f3414" strokeWidth="2" /></g>],
  ["מזבח הנחושת", "בחצר, לקרבנות", "Exodus.27.1", <g key="i"><path d="M736 274v-50h72v50Z" fill="#a9622f" stroke="#5f3414" strokeWidth="2" /><path d="M736 224l-4-12 14 12M808 224l4-12-14 12" fill="#a9622f" stroke="#5f3414" /><path d="M772 190c14 14 12 30 0 32-12-2-14-18 0-32Z" fill="#e8902f" stroke="#8a4a10" /></g>],
  ["חצר", "קלעים לבנים סביב", "Exodus.27.9", <g key="j">{Array.from({ length: 17 }, (_, i) => <path key={i} d={`M${20 + i * 50} 284v46`} stroke="#8a5a22" strokeWidth="5" />)}<path d="M20 288h800v32H20Z" fill="#fffdf6" stroke="#a99c80" strokeWidth="2" /></g>],
];
function Mishkan() {
  const [n, setN] = useState(0), p = PARTS[n - 1];
  return <div><svg viewBox="0 0 840 340" className="kw-gar" role="img" aria-label={n ? `המשכן: ${PARTS.slice(0, n).map((x) => x[0]).join(", ")}` : "מדבר ריק"}><rect width="840" height="340" rx="24" fill="#cfe3ef" /><path d="M0 250Q200 226 430 246T840 238V316a24 24 0 0 1-24 24H24a24 24 0 0 1-24-24Z" fill="#e6cf9b" />{PARTS.slice(0, n).map((x) => <g key={x[0]} className="kw-drop k-raw">{x[3]}</g>)}</svg>
    <p className="kw-say" role="status">{p ? <><b>{p[0]}.</b> {p[1]}. <Link href={`/study/${p[2]}`} className="kw-l">לפסוק</Link></> : "בונים את המשכן חלק אחר חלק."}</p>
    <button type="button" className="kw-b" onClick={() => { const m = n >= PARTS.length ? 0 : n + 1; setN(m); if (m) say(PARTS[m - 1][0]); }}>{n >= PARTS.length ? "בונים שוב" : `מוסיפים: ${PARTS[n][0]}`}</button></div>;
}
/* ── בגדי הכוהן הגדול, לפי ויקרא ח׳ ── */
const GARB: [string, string, React.ReactNode][] = [
  ["כתונת", "Leviticus.8.7", <path key="1" d="M150 112h60l58 58-22 24-26-22v196H140V172l-26 22-22-24Z" fill="#fffdf6" />],
  ["אבנט", "Leviticus.8.7", <path key="2" d="M138 206h84v16h-84Zm36 16h12l4 80h-16Z" fill="#c4513f" />],
  ["מעיל", "Leviticus.8.7", <g key="3"><path d="M146 116h68l12 56v158h-92V172Z" fill="#3f6fae" />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={144 + i * 18} cy="334" r="6" fill={i % 2 ? "#c4513f" : "#dba850"} />)}</g>],
  ["אפוד", "Leviticus.8.7", <path key="4" d="M146 182h68v92h-68ZM150 118h12v64h-12ZM198 118h12v64h-12Z" fill="#d9a441" />],
  ["חושן", "Leviticus.8.8", <g key="5"><rect x="154" y="140" width="52" height="54" rx="3" fill="#e9c45f" />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={159 + (i % 3) * 15} y={144 + Math.floor(i / 3) * 12} width="11" height="9" fill={["#c4513f", "#6f9a4d", "#f3cf62", "#5b8fb9", "#7a5a86", "#bcd9ea", "#e08b45", "#a9a295", "#4a5a78", "#4f9d8f", "#8a5a35", "#fffdf6"][i]} />)}</g>],
  ["מצנפת", "Leviticus.8.9", <path key="6" d="M146 62q34-46 68 0v18h-68Z" fill="#fffdf6" />],
  ["ציץ", "Leviticus.8.9", <path key="7" d="M150 76h60v9h-60Z" fill="#e9b93c" />],
];
function Priest() {
  const [n, setN] = useState(0), [msg, setMsg] = useState(""), left = [...GARB].map((g, i) => [g, i] as const).filter(([, i]) => i >= n).sort((a, b) => a[0][0].localeCompare(b[0][0], "he"));
  return <div className="kw-2"><svg viewBox="60 20 240 370" className="kw-pr" role="img" aria-label={`הבגדים שהולבשו: ${GARB.slice(0, n).map((g) => g[0]).join(", ") || "עוד לא"}`}><ellipse cx="180" cy="96" rx="26" ry="30" fill="#ead9b8" stroke="#8d7a55" strokeDasharray="5 5" /><path d="M150 124h60l34 40v150H116V164Z" fill="#ead9b8" stroke="#8d7a55" strokeDasharray="5 5" /><g stroke="#3a2b1d" strokeWidth="2" strokeLinejoin="round">{GARB.slice(0, n).map((g) => <g key={g[0]} className="kw-drop">{g[2]}</g>)}</g></svg>
    <div><p className="kw-say" role="status">{msg || "משה הלביש את אהרן לפי הסדר. מה ראשון?"}</p><div className="flex flex-wrap gap-3">{left.map(([g, i]) => <button key={g[0]} type="button" className="kw-b" onClick={() => { if (i === n) { setN(n + 1); setMsg(n + 1 === GARB.length ? "הכוהן הגדול מוכן לעבודה!" : `נכון, ${g[0]}. ומה עכשיו?`); say(g[0]); } else setMsg(`${g[0]} בא אחר כך. נסו בגד אחר.`); }}>{g[0]}</button>)}{n > 0 && <button type="button" className="kw-l" onClick={() => { setN(0); setMsg(""); }}>מהתחלה</button>}</div><p className="mt-4"><Link className="kw-l" href="/study/Leviticus.8.7">הסדר בפסוקים</Link>. המכנסיים נלבשים ראשונים, מתחת לבגדים.</p></div></div>;
}
/* ── צביעה בגואש ── */
const PAINT = ["#c4513f", "#e08b45", "#f3cf62", "#6f9a4d", "#5b8fb9", "#7a5a86", "#8a5a35", "#e7a0b4", "#ffffff"];
function Paint({ stops }: { stops: Stop[] }) {
  const cv = useRef<HTMLCanvasElement>(null), [col, setCol] = useState(PAINT[0]), [size, setSize] = useState(26), [pic, setPic] = useState("ark"), on = useRef<[number, number] | null>(null), pics = kidsStore.use().pics, [msg, setMsg] = useState("");
  const clear = () => { const g = cv.current?.getContext("2d"); if (g) { g.fillStyle = "#fffdf6"; g.fillRect(0, 0, 800, 800); } };
  useEffect(clear, [pic]);
  const at = (e: React.PointerEvent): [number, number] => { const r = cv.current!.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 800, ((e.clientY - r.top) / r.height) * 800]; };
  const draw = (e: React.PointerEvent) => { if (!on.current) return; const g = cv.current!.getContext("2d")!, [x, y] = at(e), [a, b] = on.current, d = Math.hypot(x - a, y - b), n = Math.max(1, Math.ceil(d / 5)); g.fillStyle = col; for (let i = 0; i <= n; i++) { const px = a + ((x - a) * i) / n, py = b + ((y - b) * i) / n; g.globalAlpha = 0.16; for (let k = 0; k < 5; k++) { const o = size * 0.28; g.beginPath(); g.ellipse(px + Math.sin(k * 2.1 + px) * o, py + Math.cos(k * 1.7 + py) * o, size * 0.62, size * 0.5, k, 0, 7); g.fill(); } } g.globalAlpha = 1; on.current = [x, y]; };
  const lines = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="800" height="800"><style>*{stroke:#3a2b1d;stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round}[fill]{fill:none!important}text{fill:#3a2b1d!important;stroke:none;font:700 11px serif;text-anchor:middle}</style>${ART[pic]}</svg>`;
  const save = async () => { const c = document.createElement("canvas"); c.width = c.height = 420; const g = c.getContext("2d")!; g.drawImage(cv.current!, 0, 0, 420, 420); const im = new Image(); im.src = `data:image/svg+xml,${encodeURIComponent(lines())}`; await im.decode().catch(() => undefined); g.drawImage(im, 0, 0, 420, 420); const s = c.toDataURL("image/jpeg", 0.8); kidsStore.set((k) => ({ ...k, pics: [{ d: `${todayIso()}-${k.pics.length}-${s.length}`, s }, ...k.pics].slice(0, 12) })); setMsg("הציור נשמר בגלריה שלמטה."); };
  return <div><label className="kw-say block">מה צובעים? <select value={pic} onChange={(e) => setPic(e.target.value)} className="min-h-12 rounded-lg border px-3">{[...new Set(["ark", "rainbow", "flower", "fish", ...stops.map((s) => s.mo)])].map((m) => <option key={m} value={m}>{artName(m)}</option>)}</select></label>
    <div className="kw-pt"><canvas ref={cv} width={800} height={800} aria-label={`משטח צביעה: ${artName(pic)}`} onPointerDown={(e) => { on.current = at(e); e.currentTarget.setPointerCapture(e.pointerId); draw(e); }} onPointerMove={draw} onPointerUp={() => { on.current = null; }} onPointerCancel={() => { on.current = null; }} data-kid-paint /><svg viewBox="0 0 100 100" className="k-art kw-ln" aria-hidden dangerouslySetInnerHTML={{ __html: ART[pic] }} /></div>
    <div className="mt-4 flex flex-wrap items-center gap-3" role="group" aria-label="צבעים">{PAINT.map((c, i) => <button key={c} type="button" className="kw-c" style={{ background: c }} aria-pressed={col === c} aria-label={["אדום", "כתום", "צהוב", "ירוק", "כחול", "סגול", "חום", "ורוד", "לבן, למחיקה"][i]} onClick={() => setCol(c)} />)}<label className="flex items-center gap-2">מכחול <input type="range" min={10} max={60} value={size} onChange={(e) => setSize(Number(e.target.value))} /></label></div>
    <div className="mt-4 flex flex-wrap gap-3"><button type="button" className="kw-b" onClick={() => void save()}>שמירה בגלריה</button><button type="button" className="kw-l" onClick={clear}>דף חדש</button><span role="status">{msg}</span></div>
    {pics.length > 0 && <><h3 className="kw-h mt-8">הגלריה שלי</h3><p className="text-muted">שמורה במכשיר הזה בלבד. עד 12 ציורים.</p><ul className="kw-gal">{pics.map((q, i) => <li key={q.d}><img src={q.s} alt={`ציור ${i + 1}`} width={420} height={420} /><button type="button" className="kw-l" onClick={() => kidsStore.set((k) => ({ ...k, pics: k.pics.filter((z) => z.d !== q.d) }))}>הסרה</button></li>)}</ul></>}</div>;
}
/* ── חפשו בציור ── */
const HUNT = [{ s: "garden", t: "הגן" }, { s: "land", t: "הארץ" }, { s: "pasture", t: "המרעה" }], HID = ["star", "bell", "coin", "dove", "crown", "flame"], POS = [[[9, 62], [31, 80], [52, 71], [70, 40], [84, 78], [22, 38]], [[12, 74], [38, 58], [57, 84], [77, 66], [90, 45], [24, 88]], [[8, 82], [27, 60], [46, 88], [63, 52], [82, 84], [92, 60]]];
function Hunt() {
  const [k, setK] = useState(0), [got, setGot] = useState<string[]>([]);
  return <div><p className="kw-say" role="status">{got.length === 6 ? "מצאתם את כל השישה!" : `שישה דברים התחבאו בציור. נשארו: ${HID.filter((h) => !got.includes(h)).map(artName).join(", ")}.`}</p><div className="kw-hunt"><img src={`/scenes/${HUNT[k].s}.webp`} alt={HUNT[k].t} width={1600} height={900} />{HID.map((h, i) => <button key={h} type="button" aria-label={got.includes(h) ? artName(h) : "משהו מוסתר"} data-got={got.includes(h) || undefined} style={{ left: `${POS[k][i][0]}%`, top: `${POS[k][i][1]}%` }} onClick={() => { setGot((g) => (g.includes(h) ? g : [...g, h])); say(artName(h)); }}><Pic a={h} /></button>)}</div><div className="mt-4 flex flex-wrap gap-3">{HUNT.map((h, i) => <button key={h.s} type="button" className="kw-b" aria-pressed={k === i} onClick={() => { setK(i); setGot([]); }}>{h.t}</button>)}</div></div>;
}
/* ── זיכרון של כלי המשכן ── */
const KELIM: [string, string][] = [["arkholy", "ארון"], ["menorah", "מנורה"], ["altar", "מזבח"], ["breastplate", "חושן"], ["bell", "פעמון"], ["yarn", "יריעות"]];
const mix = <T,>(l: T[]) => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
function Pairs() {
  const [c, setC] = useState<string[]>([]), [up, setUp] = useState<number[]>([]), [won, setWon] = useState<string[]>([]);
  const deal = () => { setC(mix([...KELIM, ...KELIM].map((x) => x[0]))); setUp([]); setWon([]); };
  useEffect(deal, []);
  const he = (a: string) => KELIM.find((x) => x[0] === a)![1];
  return <div><p className="kw-say" role="status">{won.length === 6 ? "כל כלי המשכן נמצאו!" : "מוצאים זוגות של כלי המשכן."}</p><div className="kw-mm">{c.map((a, i) => { const on = up.includes(i) || won.includes(a); return <button key={i} type="button" data-on={on || undefined} aria-label={on ? he(a) : `קלף ${i + 1}, סגור`} onClick={() => { if (on) return; const n = up.length === 2 ? [i] : [...up, i]; setUp(n); say(he(a)); if (n.length === 2 && c[n[0]] === a) { setWon((w) => [...w, a]); setUp([]); } }}>{on ? <><Pic a={a} /><span>{he(a)}</span></> : null}</button>; })}</div><button type="button" className="kw-b mt-5" onClick={deal}>מערבבים שוב</button></div>;
}
/* ── חיות זזות, אותיות ── */
function Zoo() { const [m, setM] = useState<string>(""), [k, setK] = useState(0); return <div><p className="kw-say" role="status">{m ? artName(m) : "נוגעים בחיה, והיא זזה."}</p><div className="kw-zoo">{ANIMALS.concat("fish").map((a) => <button key={a} type="button" aria-label={artName(a)} onClick={() => { setM(a); setK(k + 1); say(artName(a)); }}><span key={m === a ? k : 0} data-a={m === a ? a : undefined}><Pic a={a} /></span></button>)}</div></div>; }
function Letters() { const [i, setI] = useState(0), l = LETTERS[i]; return <div><div className="kw-let"><b aria-hidden>{l[0]}</b><Pic a={l[2]} /><p>{l[0]} כמו <strong>{l[1]}</strong><Link href={`/kids/${l[3]}`} className="kw-l flex!">לסיפור</Link></p></div><div className="kw-abc">{LETTERS.map((x, k) => <button key={x[0]} type="button" aria-pressed={k === i} onClick={() => { setI(k); say(`${x[0]} כמו ${x[1]}`); }}>{x[0]}</button>)}</div></div>; }

const TABS: [string, string, string, string][] = [["board", "path", "לוח המסע", "כל פרשה היא תחנה. לוחצים על התחנה הבאה וקוראים."], ["album", "star", "המדבקות שלי", "כאן נדבקות המדבקות של הסיפורים שקראתם."], ["garden", "flower", "הגינה שלי", "על כל יום של סיפור צומח פרח."], ["ark", "ark", "תיבת נח", "גוררים את החיות אל התיבה."], ["zoo", "lion", "חיות", "נוגעים בחיה והיא זזה."], ["mishkan", "tent", "בונים משכן", "לוחצים על הכפתור ומוסיפים חלק."], ["priest", "breastplate", "הכוהן הגדול", "מלבישים את הבגדים לפי הסדר."], ["pairs", "arkholy", "זיכרון", "הופכים שני קלפים ומחפשים זוג."], ["paint", "rainbow", "צובעים", "בוחרים צבע ומציירים עם האצבע."], ["hunt", "coin", "מה התחבא?", "מחפשים שישה דברים בתוך הציור."], ["abc", "book", "אותיות", "לוחצים על אות ורואים ציור."]];
export default function KidsWorld({ stops }: { stops: Stop[] }) {
  const [t, setT] = useState("board"), [pre, setPre] = useState(false), k = kidsStore.use(), [open, setOpen] = useState(false), [tip, setTip] = useState(false);
  useEffect(() => { const q = new URLSearchParams(location.search).get("t"); if (q && TABS.some((x) => x[0] === q)) setT(q); }, []);
  // זמן שההורים קבעו: נספר רק כשהדף פתוח
  useEffect(() => { const i = setInterval(() => { if (document.hidden) return; const d = todayIso(); kidsStore.set((s) => ({ ...s, used: { d, m: s.used.d === d ? s.used.m + 1 : 1 } })); }, 60000); return () => clearInterval(i); }, []);
  const over = k.limit > 0 && k.used.d === todayIso() && k.used.m >= k.limit, tab = TABS.find((x) => x[0] === t)!;
  if (over) return <section className="kw kw-over" data-kids-over><Pic a="moon" label="ירח" /><h2>די להיום</h2><p>היה נעים ללמוד יחד. נתראה מחר!</p><button type="button" className="kw-l" onClick={async () => { if (await sure("הורים: להוסיף היום עוד עשר דקות?")) kidsStore.set((s) => ({ ...s, used: { ...s.used, m: Math.max(0, s.limit - 10) } })); }}>להורים: עוד עשר דקות</button></section>;
  return <div className="kw" data-kids-world={t} data-pre={pre || undefined}>
    <nav aria-label="מה עושים"><ul>{TABS.map(([id, a, he]) => <li key={id}><button type="button" aria-pressed={t === id} aria-label={he} onClick={() => { setT(id); setTip(false); say(he); history.replaceState(null, "", `?t=${id}`); document.getElementById("kw-m")?.scrollIntoView({ block: "nearest" }); }}><Pic a={a} />{!pre && <span>{he}</span>}</button></li>)}</ul></nav>
    <div className="kw-top"><button type="button" className="kw-b" aria-expanded={tip} onClick={() => { setTip(!tip); if (!tip) say(tab[3]); }}>מה עושים כאן?</button><button type="button" className="kw-l" aria-pressed={pre} onClick={() => setPre(!pre)}>תפריט של ציורים בלבד</button><button type="button" className="kw-l" aria-expanded={open} onClick={() => setOpen(!open)}>להורים</button></div>
    {tip && <p className="kw-say" role="status">{tab[3]}</p>}
    {open && <p className="kw-par"><label>זמן ביום <select value={k.limit} onChange={(e) => kidsStore.set((s) => ({ ...s, limit: Number(e.target.value) }))} className="min-h-12 rounded-lg border px-3">{[0, 10, 15, 20, 30, 45, 60].map((m) => <option key={m} value={m}>{m ? `${m} דקות` : "בלי הגבלה"}</option>)}</select></label> בסוף הזמן יופיע מסך ״די להיום״. ההקראה פועלת כשיש במכשיר קול עברי.</p>}
    <section id="kw-m" aria-labelledby="kw-h"><h2 id="kw-h">{tab[2]}</h2>{t === "board" ? <Board stops={stops} /> : t === "album" ? <Album stops={stops} /> : t === "garden" ? <Garden /> : t === "ark" ? <Ark /> : t === "zoo" ? <Zoo /> : t === "mishkan" ? <Mishkan /> : t === "priest" ? <Priest /> : t === "pairs" ? <Pairs /> : t === "paint" ? <Paint stops={stops} /> : t === "hunt" ? <Hunt /> : <Letters />}</section>
  </div>;
}
