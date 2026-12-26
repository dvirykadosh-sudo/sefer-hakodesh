"use client";

import { useState } from "react";

const at = (s: string) => s.trim().split(/\s+/).map((p) => { const [x, y] = p.split(",").map(Number); return [Math.round((x - 35.219) * 38000), Math.round((31.7885 - y) * 44700)]; });
const P = (s: string, z = true) => `M${at(s).map((p) => p.join(" ")).join("L")}${z ? "Z" : ""}`;
const [KX, KY] = [820, 880];
type L = { id: string; t: string; x: string; old: boolean; draw: React.ReactNode };
const W = { fill: "none", strokeWidth: 9, strokeLinejoin: "round" as const };
const T = ({ p, children }: { p: string; children: string }) => { const [[x, y]] = at(p); return <text x={x} y={y} textAnchor="middle" className="jl-t">{children}</text>; };
const LAYERS: L[] = [
  { id: "city", t: "עיר דוד", x: "הרכס שמדרום להר הבית, ליד מעיין הגיחון. כאן הייתה ירושלים בימי דוד.", old: true, draw: <><path d={P("35.2348,31.7752 35.2368,31.7752 35.2366,31.7728 35.2356,31.7706 35.2346,31.7708 35.2344,31.773")} fill="#c98f45" fillOpacity=".75" stroke="#6b4316" strokeWidth="3" /><T p="35.2356,31.7729">עיר דוד</T></> },
  { id: "mount", t: "הר הבית והמקדש", x: "הורדוס הרחיב את הרחבה. המקדש פונה למזרח.", old: true, draw: <><path d={P("35.2339,31.7802 35.2369,31.7806 35.2373,31.776 35.2346,31.7758")} fill="#efe3c4" stroke="#6b4316" strokeWidth="5" /><path d={P("35.2347,31.7788 35.2362,31.7789 35.2363,31.7777 35.2348,31.7776")} fill="#d9a63d" stroke="#6b4316" strokeWidth="3" /><T p="35.2356,31.7768">הר הבית</T><T p="35.2355,31.778">המקדש</T></> },
  { id: "upper", t: "העיר העליונה", x: "השכונה המערבית, גבוהה מהר הבית. בצידה עמד ארמון הורדוס.", old: true, draw: <><path d={P("35.2281,31.7765 35.2325,31.7768 35.2325,31.7722 35.2283,31.7718")} fill="#b9a4c0" fillOpacity=".6" stroke="#5a4668" strokeWidth="2.5" /><T p="35.2303,31.7743">העיר העליונה</T></> },
  { id: "w1", t: "החומה הראשונה", x: "הקדומה מכולן. מקיפה את העיר העליונה ואת עיר דוד.", old: true, draw: <path d={P("35.2341,31.7767 35.2277,31.7765 35.2277,31.7716 35.231,31.7702 35.2348,31.7702 35.2359,31.7703 35.2371,31.7728 35.2373,31.7758", false)} {...W} stroke="#8a3f22" /> },
  { id: "w2", t: "החומה השנייה", x: "צפונית לראשונה, עד מצודת אנטוניה. התוואי משוער.", old: true, draw: <path d={P("35.2292,31.7766 35.2294,31.7793 35.2304,31.7814 35.2338,31.7803", false)} {...W} stroke="#2f6f9a" /> },
  { id: "w3", t: "החומה השלישית", x: "הצפונית ביותר, מימי אגריפס. יש מחלוקת בין החוקרים כמה צפונה הגיעה.", old: true, draw: <path d={P("35.2277,31.7768 35.2262,31.7795 35.2272,31.7835 35.2312,31.7858 35.2356,31.785 35.2374,31.782 35.2369,31.7806", false)} {...W} stroke="#6b7a3a" strokeDasharray="16 10" /> },
  { id: "water", t: "מים", x: "מעיין הגיחון ממזרח, והשילוח בקצה הדרומי של עיר דוד. משם שאבו מים לניסוך בסוכות.", old: true, draw: <g fill="#4a8fb8" stroke="#1f4f6e" strokeWidth="3"><circle cx={at("35.2369,31.7731")[0][0]} cy={at("35.2369,31.7731")[0][1]} r="10" /><path d={P("35.2349,31.7708 35.2355,31.7708 35.2354,31.7703 35.2349,31.7703")} /><path d={P("35.2369,31.7731 35.2358,31.7722 35.2352,31.7708", false)} fill="none" strokeDasharray="6 6" /><g stroke="none"><T p="35.2387,31.7731">גיחון</T><T p="35.2352,31.7693">השילוח</T></g></g> },
  { id: "today", t: "היום", x: "חומות העיר העתיקה של היום נבנו לפני כחמש מאות שנה. הכותל הוא חלק מהקיר המערבי של הר הבית.", old: false, draw: <><path d={P("35.2277,31.7766 35.2268,31.7792 35.2303,31.7817 35.2337,31.7829 35.2372,31.7832 35.2374,31.7808 35.2373,31.7758 35.2342,31.7747 35.2296,31.7728 35.228,31.7735")} fill="#fff" fillOpacity=".18" stroke="#1d130a" strokeWidth="6" strokeDasharray="4 5" /><path d={P("35.2345,31.7771 35.23455,31.7763", false)} stroke="#e8b32f" strokeWidth="13" />{([["שער יפו", "35.2264,31.7763"], ["שער שכם", "35.2303,31.7826"], ["שער האריות", "35.2391,31.7811"], ["שער האשפות", "35.234,31.7739"], ["שער ציון", "35.2289,31.7722"], ["הכותל", "35.2334,31.7768"]] as const).map(([t, p]) => <T key={t} p={p}>{t}</T>)}</> },
];
/** ירושלים בשכבות: בית שני, והיום */
export default function JerusalemLayers() {
  const [on, setOn] = useState<string[]>(["city", "mount", "upper", "w1", "w2", "w3", "water"]), [pick, setPick] = useState("mount"), [mix, setMix] = useState(0);
  const x = LAYERS.find((l) => l.id === pick)!, flip = (id: string) => { setPick(id); setOn((o) => (o.includes(id) ? o.filter((q) => q !== id) : [...o, id])); };
  return (
    <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.25fr_1fr]" data-jerusalem>
      <div dir="ltr"><svg viewBox={`0 0 ${KX} ${KY}`} className="w-full rounded-xl" role="img" aria-label="מפת ירושלים בשכבות"><rect width={KX} height={KY} fill="#dfcf9f" />
        <path d={P("35.2376,31.79 35.2386,31.782 35.2382,31.776 35.2376,31.771 35.2362,31.7685", false)} stroke="#b59d63" strokeWidth="26" fill="none" /><path d={P("35.2258,31.778 35.226,31.773 35.2275,31.7698 35.232,31.769 35.236,31.7688", false)} stroke="#b59d63" strokeWidth="26" fill="none" />
        {[[35.2405, 31.7785], [35.2402, 31.7755], [35.2403, 31.7812]].map(([a, b]) => <path key={b} d="M-46 22-14-24 6 2 20-14 48 22Z" transform={`translate(${at(`${a},${b}`)[0].join(" ")})`} fill="#a9b97a" stroke="#5f6d38" strokeWidth="2.5" />)}
        <T p="35.2399,31.7798">הר הזיתים</T><T p="35.2392,31.7845">נחל קדרון</T><T p="35.2262,31.7708">גיא בן הינום</T>
        {LAYERS.map((l) => (on.includes(l.id) || (!l.old && mix > 0)) && <g key={l.id} style={{ opacity: l.old ? 1 - mix * 0.72 : on.includes("today") ? 1 : mix, transition: "opacity .3s" }} className={pick === l.id ? "jl-on" : ""}>{l.draw}</g>)}
        <g transform={`translate(52 ${KY - 60})`}><path d="M0-34 9 0 0-7-9 0Z" fill="#9a3b22" /><text y="22" textAnchor="middle" className="jl-t">צפון</text></g></svg>
        <label dir="rtl" className="mt-3 flex items-center gap-4 text-lg"><span>בית שני</span><input type="range" min={0} max={1} step={0.02} value={mix} onChange={(e) => { setMix(Number(e.target.value)); if (Number(e.target.value) > 0.5) setPick("today"); }} className="min-h-11 flex-1" aria-label="מעבר מבית שני אל היום" /><span>היום</span></label></div>
      <div><ul>{LAYERS.map((l) => <li key={l.id} className="border-b border-line"><button type="button" aria-pressed={on.includes(l.id)} onClick={() => flip(l.id)} className="flex min-h-13 w-full items-center justify-between gap-4 text-start text-xl"><b className={pick === l.id ? "text-accent" : ""}>{l.t}</b><span className="text-muted">{on.includes(l.id) ? "מוצג" : "מוסתר"}</span></button></li>)}</ul>
        <p role="status" className="mt-5 text-xl leading-relaxed"><b>{x.t}.</b> {x.x}</p><p className="mt-4 text-muted">מפה סכמטית. תוואי החומות משוער, ולפי יוסף בן מתתיהו היו שלוש חומות.</p></div>
    </div>
  );
}
