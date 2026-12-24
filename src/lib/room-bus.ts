// עדכונים מיידיים לחדרי חברותא: פעולה בחדר מעירה את מי שמחובר ב-SSE. חי בזיכרון של מופע השרת;
// אם יש כמה מופעים, הסקירה הרגילה (שממשיכה ברקע) משלימה את החסר.

export type RoomEvent = { type: "change" } | { type: "signal"; from: string; to: string; data: unknown };
type Sub = { me: string; send: (e: RoomEvent) => void };
const g = globalThis as unknown as { __roomBus?: Map<string, Set<Sub>> };
const rooms = (g.__roomBus ??= new Map());
const MAX_PER_ROOM = 30;

export function subscribeRoom(id: string, me: string, send: Sub["send"]): (() => void) | null {
  let set = rooms.get(id);
  if (!set) rooms.set(id, (set = new Set()));
  if (set.size >= MAX_PER_ROOM) return null;
  const sub = { me, send };
  set.add(sub);
  return () => {
    set.delete(sub);
    if (!set.size && rooms.get(id) === set) rooms.delete(id);
  };
}

export function publishRoom(id: string, e: RoomEvent): void {
  for (const s of rooms.get(id) ?? []) if (e.type === "change" || s.me === e.to) s.send(e);
}
