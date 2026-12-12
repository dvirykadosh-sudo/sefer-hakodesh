// חדרי חברותא: מיקום משותף בטקסט + צ׳אט. השמירה במסד (ChavrutaRoom / ChavrutaMessage), הסנכרון בסקירה (polling) —
// בלי WebSocket, כך שזה עובד גם באירוח serverless. נוכחות ("מי מחובר") נשמרת בזיכרון של מופע השרת בלבד.

import { prisma } from "./db";
import { parseUrlRef } from "./refs";

export const ROOM_TTL_DAYS = 14;
const ID_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

export function newRoomId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return [...bytes].map((b) => ID_ALPHABET[b % ID_ALPHABET.length]).join("");
}

export function isRoomId(s: unknown): s is string {
  return typeof s === "string" && /^[a-z0-9]{8}$/.test(s);
}

export function cleanName(s: unknown): string {
  return typeof s === "string" ? s.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, 30) : "";
}

export function cleanText(s: unknown): string {
  return typeof s === "string" ? s.replace(/<[^>]*>/g, "").trim().slice(0, 600) : "";
}

/** מראה מקום בסיסי (פרק/עמוד) תקין, או null */
export function cleanUrlRef(s: unknown): string | null {
  if (typeof s !== "string" || s.length > 120) return null;
  const p = parseUrlRef(s);
  return p?.book ? p.base : null;
}

/** "clientId:שם" — המזהה מונע הד (לא מקפיצים את מי שהזיז), השם מוצג לחברותא */
export function mover(clientId: string, name: string): string {
  return `${clientId.slice(0, 16)}:${name}`;
}

export function isClientId(s: unknown): s is string {
  return typeof s === "string" && /^[a-z0-9]{6,16}$/.test(s);
}

// ---------------- נוכחות ----------------
const presence = new Map<string, Map<string, { name: string; at: number }>>();
const ONLINE_MS = 15_000;

export function touchPresence(roomId: string, clientId: string, name: string): { id: string; name: string }[] {
  const now = Date.now();
  let room = presence.get(roomId);
  if (!room) presence.set(roomId, (room = new Map()));
  if (name) room.set(clientId, { name, at: now });
  for (const [k, v] of room) if (now - v.at > ONLINE_MS) room.delete(k);
  if (presence.size > 2000) for (const [k, v] of presence) if (!v.size) presence.delete(k);
  return [...room.entries()].map(([id, v]) => ({ id, name: v.name }));
}

export async function pruneOldRooms(): Promise<void> {
  const cutoff = new Date(Date.now() - ROOM_TTL_DAYS * 86_400_000);
  await prisma.chavrutaRoom.deleteMany({ where: { updatedAt: { lt: cutoff } } }).catch(() => undefined);
}
