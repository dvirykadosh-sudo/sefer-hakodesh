// עדכונים מיידיים לחדרי חברותא: פעולה בחדר מעירה את מי שמחובר ב-SSE. חי בזיכרון של מופע השרת;
// אם יש כמה מופעים, הסקירה הרגילה (שממשיכה ברקע) משלימה את החסר.

export type RoomEvent = { type: "change" } | { type: "signal"; from: string; to: string; data: unknown };
type Sub = { me: string; send: (e: RoomEvent) => void };
const g = globalThis as unknown as { __roomBus?: Map<string, Set<Sub>> };
const rooms = (g.__roomBus ??= new Map());
const MAX_PER_ROOM = 30;
/** חיבורים פתוחים בכל השרת, ולכל כתובת (כיתה שלמה מאותה רשת עדיין נכנסת). מעבר לזה החדר עובד בסקירה הרגילה */
const MAX_TOTAL = 800;
const MAX_PER_IP = 60;
let total = 0;
const perIp = new Map<string, number>();

export function subscribeRoom(id: string, me: string, send: Sub["send"], ip = "local"): (() => void) | null {
  if (total >= MAX_TOTAL || (perIp.get(ip) ?? 0) >= MAX_PER_IP) return null;
  let set = rooms.get(id);
  if (!set) rooms.set(id, (set = new Set()));
  if (set.size >= MAX_PER_ROOM) return null;
  const sub = { me, send };
  set.add(sub);
  total++;
  perIp.set(ip, (perIp.get(ip) ?? 0) + 1);
  return () => {
    if (!set.delete(sub)) return;
    total--;
    const left = (perIp.get(ip) ?? 1) - 1;
    if (left > 0) perIp.set(ip, left);
    else perIp.delete(ip);
    if (!set.size && rooms.get(id) === set) rooms.delete(id);
  };
}

export function publishRoom(id: string, e: RoomEvent): void {
  for (const s of rooms.get(id) ?? []) if (e.type === "change" || s.me === e.to) s.send(e);
}
