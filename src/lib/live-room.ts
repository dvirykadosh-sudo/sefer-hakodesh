import { randomBytes, randomInt } from "node:crypto";
// חדרים זמניים: הצבעת כיתה וחלוקת תהילים. הכול בזיכרון השרת, בלי מסד. החדר נעלם אחרי זמן בלי פעילות או כשהשרת עולה מחדש.
export interface Ask { t: string; o: string[]; ok: number; show: boolean; n: number }
export interface LiveRoom { kind: "vote" | "psalms"; host: string; title: string; at: number; ask?: Ask; votes: Map<string, number>; claims: Map<number, { by: string; name: string; done: boolean }> }
const TTL = { vote: 3 * 3600_000, psalms: 48 * 3600_000 }, MAX = 400;
const g = globalThis as unknown as { __liveRooms?: Map<string, LiveRoom> };
const rooms: Map<string, LiveRoom> = (g.__liveRooms ??= new Map());
const clean = (s: unknown, n: number) => (typeof s === "string" ? s.replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n) : "");
export const isMe = (s: unknown): s is string => typeof s === "string" && /^[a-z0-9-]{12,40}$/i.test(s);
export function sweep(now = Date.now()) { for (const [k, r] of rooms) if (now - r.at > TTL[r.kind]) rooms.delete(k); }
export function openRoom(kind: "vote" | "psalms", title: unknown, now = Date.now()): { code: string; host: string } | null {
  sweep(now);
  if (rooms.size >= MAX) return null;
  let code = ""; do code = String(randomInt(100_000, 1_000_000)); while (rooms.has(code));
  const host = randomBytes(18).toString("hex");
  rooms.set(code, { kind, host, title: clean(title, 60), at: now, votes: new Map(), claims: new Map() });
  return { code, host };
}
export const getRoom = (code: unknown, now = Date.now()): LiveRoom | null => { const r = typeof code === "string" ? rooms.get(code) : undefined; return r && now - r.at <= TTL[r.kind] ? r : null; };
/** מה שמשתתף רואה. התשובה הנכונה והתוצאות נשלחות רק אחרי שהמורה חשף אותן */
export function view(r: LiveRoom, me: string, host: boolean) {
  const a = r.ask, open = !!a && (a.show || host), counts = a ? a.o.map((_, i) => [...r.votes.values()].filter((v) => v === i).length) : [];
  return { kind: r.kind, title: r.title, ask: a ? { t: a.t, o: a.o, n: a.n, show: a.show, ok: open ? a.ok : null, counts: open ? counts : null, total: r.votes.size, mine: r.votes.get(me) ?? null } : null, claims: [...r.claims].map(([n, c]) => ({ n, name: c.name, done: c.done, mine: c.by === me })) };
}
type Body = Record<string, unknown>;
/** פעולה בחדר. מחזיר הודעת שגיאה, או null כשהצליח */
export function act(r: LiveRoom, b: Body, now = Date.now()): string | null {
  const host = b.host === r.host, me = isMe(b.me) ? b.me : null, n = Number(b.n);
  if (b.a === "ask" && r.kind === "vote") {
    if (!host) return "רק מי שפתח את החדר יכול לשאול";
    const o = (Array.isArray(b.o) ? b.o : []).map((x) => clean(x, 80)).filter(Boolean).slice(0, 4), t = clean(b.t, 200), ok = Number(b.ok);
    if (!t || o.length < 2) return "צריך שאלה ולפחות שתי תשובות";
    r.ask = { t, o, ok: Number.isInteger(ok) && ok >= 0 && ok < o.length ? ok : -1, show: false, n: (r.ask?.n ?? 0) + 1 }; r.votes = new Map();
  } else if (b.a === "show" && r.ask) { if (!host) return "רק מי שפתח את החדר יכול לחשוף"; r.ask.show = true; }
  else if (b.a === "vote" && r.ask && me) {
    if (r.ask.show) return "ההצבעה נסגרה"; if (n !== r.ask.n) return "השאלה התחלפה";
    const i = Number(b.i); if (!Number.isInteger(i) || i < 0 || i >= r.ask.o.length) return "תשובה לא תקינה";
    if (!r.votes.has(me) && r.votes.size >= 300) return "החדר מלא"; r.votes.set(me, i);
  } else if ((b.a === "claim" || b.a === "done" || b.a === "drop") && r.kind === "psalms" && me) {
    if (!Number.isInteger(n) || n < 1 || n > 150) return "מספר מזמור לא תקין";
    const c = r.claims.get(n);
    if (b.a === "claim") { const name = clean(b.name, 24); if (!name) return "כתבו שם פרטי או כינוי"; if (c && c.by !== me) return "המזמור כבר נלקח"; r.claims.set(n, { by: me, name, done: c?.done ?? false }); }
    else { if (!c || (c.by !== me && !host)) return "המזמור אינו שלכם"; if (b.a === "drop") r.claims.delete(n); else c.done = !c.done; }
  } else return "בקשה לא תקינה";
  r.at = now;
  return null;
}
