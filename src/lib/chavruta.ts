"use client";

// צד הלקוח של חדרי החברותא: זהות מקומית (מזהה אקראי + שם) והחדר הפעיל, נשמרים בדפדפן.

import { createLocalStore } from "./local-store";

export interface ChavrutaLocal {
  clientId: string;
  name: string;
  /** החדר הפעיל — נשאר פעיל גם במעבר בין דפים, עד שיוצאים ממנו */
  roomId: string | null;
  /** לעקוב אוטומטית אחרי מיקום החברותא */
  follow: boolean;
}

/** כמה מחוברים עכשיו לחדר (לא נשמר בין ביקורים) */
export const ROOM_ONLINE_EVENT = "chavruta:online";
export const ROOM_TOGGLE_EVENT = "chavruta:toggle";

export const chavrutaStore = createLocalStore<ChavrutaLocal>("sefer:chavruta", { clientId: "", name: "", roomId: null, follow: true });

export function ensureClientId(): string {
  const cur = chavrutaStore.get().clientId;
  if (cur) return cur;
  const id = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 12);
  chavrutaStore.set((s) => ({ ...s, clientId: id }));
  return id;
}

export interface RoomState {
  id: string;
  urlRef: string;
  segment: number;
  movedBy: string | null;
  updatedAt: number;
}
export interface RoomMessage {
  id: string;
  name: string;
  text: string;
  segment: number | null;
  urlRef: string | null;
  at: number;
}

export function inviteUrl(roomId: string, urlRef: string): string {
  return `${window.location.origin}/study/${encodeURIComponent(urlRef)}?room=${roomId}`;
}

export async function createRoom(urlRef: string, segment: number): Promise<string> {
  const { clientId, name } = chavrutaStore.get();
  const res = await fetch("/api/chavruta", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ urlRef, segment, name, clientId }) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "פתיחת החדר נכשלה");
  return data.id as string;
}

export async function roomAction(roomId: string, body: Record<string, unknown>): Promise<Response> {
  const { clientId, name } = chavrutaStore.get();
  return fetch(`/api/chavruta/${roomId}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, clientId, name }) });
}
