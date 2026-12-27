"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { roomAction } from "@/lib/chavruta";
import { clockAt, roomClock, SUMMARY, clockText, CLOCK_OFF, summaryOf } from "@/lib/room-signals";
import { ROOM_SIGNAL_EVENT } from "./RoomCall";
type Msg = { name: string; text: string; at: number; urlRef: string | null };
type Stroke = { c: string; p: [number, number][] };
const INK = ["#1f5f9a", "#a4303a", "#2f7a4f", "#111827"], btn = "press min-h-9 rounded-lg border border-line px-2.5 py-1 font-semibold hover:border-accent";
/** כלים משותפים בחדר: שעון וסדר דוברים, סיכום ולוח ציור */
export default function RoomTools({ roomId, messages, names, partners, urlRef, say }: { roomId: string; messages: Msg[]; names: string[]; partners: { id: string }[]; urlRef: string; say: (t: string) => Promise<void> }) {
  const [tab, setTab] = useState<"" | "clock" | "sum" | "board">(""), clock = roomClock(messages), sum = summaryOf(messages, urlRef), [draft, setDraft] = useState<string | null>(null), [now, setNow] = useState(0), [min, setMin] = useState(3), t = clock && now ? clockAt(clock, now) : null;
  useEffect(() => { if (!clock) return; const go = () => setNow(Date.now()), a = setTimeout(go, 0), i = setInterval(go, 1000); return () => { clearTimeout(a); clearInterval(i); }; }, [clock?.at, clock]);
  return <div className="shrink-0 border-b border-line px-3 py-2 text-xs" data-room-tools>
    <div className="flex flex-wrap items-center gap-2">{([["clock", "שעון"], ["sum", "סיכום"], ["board", "לוח"]] as const).map(([k, x]) => <button key={k} type="button" className={`${btn} aria-expanded:bg-accent aria-expanded:text-bg`} aria-expanded={tab === k} onClick={() => setTab(tab === k ? "" : k)}>{x}</button>)}{clock && t && !t.over && <span className="font-semibold" data-room-clock>{t.who}: {Math.floor(t.left / 60)}:{String(t.left % 60).padStart(2, "0")}</span>}{t?.over && <span role="status">הסבב הסתיים.</span>}</div>
    {tab === "clock" && <div className="mt-2 flex flex-wrap items-center gap-2"><label>דקות לכל דובר <input type="number" min={1} max={30} value={min} onChange={(e) => setMin(Math.min(30, Math.max(1, Number(e.target.value) || 1)))} className="w-16 rounded-lg border border-line bg-bg px-2 py-1" /></label><button type="button" className={btn} onClick={() => void say(clockText(min, names))}>התחלת סבב</button>{clock && <button type="button" className={btn} onClick={() => void say(CLOCK_OFF)}>עצירה</button>}<p className="basis-full text-muted">הסדר: {names.join(", ")}. כולם רואים אותו שעון.</p></div>}
    {tab === "sum" && <div className="mt-2"><label className="block">מה למדנו בדף הזה<textarea rows={4} maxLength={560} value={draft ?? sum?.text ?? ""} onChange={(e) => setDraft(e.target.value)} className="mt-1 w-full rounded-lg border border-line bg-bg p-2 text-sm" /></label><div className="flex items-center gap-2"><button type="button" className={btn} disabled={!draft?.trim()} onClick={() => void say(SUMMARY + draft!.trim()).then(() => setDraft(null))}>שמירה לכולם</button>{sum && <span className="text-muted">עודכן בידי {sum.name}</span>}</div></div>}
    <Board open={tab === "board"} roomId={roomId} partners={partners} />
  </div>;
}
/** הקווים עוברים ישירות למי שמחובר עכשיו ולא נשמרים. מי שמצטרף מבקש את הלוח מהאחרים */
function Board({ open, roomId, partners }: { open: boolean; roomId: string; partners: { id: string }[] }) {
  const cv = useRef<HTMLCanvasElement>(null), all = useRef<Stroke[]>([]), cur = useRef<Stroke | null>(null), ids = partners.map((p) => p.id).join(","), [c, setC] = useState(INK[0]);
  const send = useCallback((data: Record<string, unknown>, only?: string) => { for (const to of only ? [only] : ids.split(",").filter(Boolean)) void roomAction(roomId, { action: "signal", to, data }).catch(() => undefined); }, [ids, roomId]);
  const draw = useCallback(() => { const x = cv.current?.getContext("2d"); if (!x) return; x.fillStyle = "#fff"; x.fillRect(0, 0, 600, 400); x.lineWidth = 4; x.lineCap = x.lineJoin = "round"; for (const s of [...all.current, ...(cur.current ? [cur.current] : [])]) { x.strokeStyle = s.c; x.beginPath(); s.p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); if (s.p.length === 1) x.lineTo(s.p[0][0] + 0.1, s.p[0][1]); x.stroke(); } }, []);
  useEffect(() => {
    const ok = (s: unknown): s is Stroke => { const v = s as Stroke; return !!v && INK.includes(v.c) && Array.isArray(v.p) && v.p.length < 600 && v.p.every((q) => Array.isArray(q) && q.length === 2 && q.every((n) => Number.isFinite(n))); };
    const on = (e: Event) => { const { from, data } = (e as CustomEvent<{ from: string; data: { kind: string; s?: unknown } }>).detail; if (data.kind === "draw" && Array.isArray(data.s)) { all.current = [...all.current, ...data.s.filter(ok)].slice(-300); draw(); } else if (data.kind === "draw-clear") { all.current = []; draw(); } else if (data.kind === "draw-ask" && all.current.length) send({ kind: "draw", s: all.current.slice(-40) }, from); };
    window.addEventListener(ROOM_SIGNAL_EVENT, on); return () => window.removeEventListener(ROOM_SIGNAL_EVENT, on);
  }, [draw, send]);
  const asked = useRef(false);
  useEffect(() => { if (!open) return; draw(); if (!asked.current && !all.current.length && ids) { asked.current = true; send({ kind: "draw-ask" }); } }, [open, draw, ids, send]);
  const at = (e: React.PointerEvent): [number, number] => { const r = cv.current!.getBoundingClientRect(); return [Math.round(((e.clientX - r.x) / r.width) * 600), Math.round(((e.clientY - r.y) / r.height) * 400)]; };
  const end = () => { const s = cur.current; if (!s) return; cur.current = null; all.current.push(s); send({ kind: "draw", s: [s] }); draw(); };
  return <div hidden={!open} className="mt-2" data-room-board><canvas ref={cv} width={600} height={400} role="img" aria-label="לוח ציור משותף. הציור בעכבר או באצבע." className="w-full touch-none rounded-lg border border-line" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); cur.current = { c, p: [at(e)] }; draw(); }} onPointerMove={(e) => { if (cur.current && cur.current.p.length < 500) { cur.current.p.push(at(e)); draw(); } }} onPointerUp={end} onPointerCancel={end} /><div className="mt-1 flex items-center gap-2">{INK.map((x, i) => <button key={x} type="button" aria-label={["כחול", "אדום", "ירוק", "שחור"][i]} aria-pressed={c === x} onClick={() => setC(x)} className="h-7 w-7 rounded-full border-2 border-line aria-pressed:border-gold" style={{ background: x }} />)}<button type="button" className={btn} onClick={() => { all.current = []; draw(); send({ kind: "draw-clear" }); }}>ניקוי לכולם</button></div><p className="mt-1 text-muted">הציור לא נשמר. הוא נעלם כשכולם יוצאים.</p></div>;
}
