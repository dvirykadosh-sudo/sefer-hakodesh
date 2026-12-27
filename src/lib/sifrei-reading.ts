"use client";

// "המשך קריאה" וסימניות ל"ספרי הקודש" — בדפדפן בלבד.

import { createLocalStore } from "./local-store";

export interface ReadEntry {
  code: string;
  unit: string;
  title: string;
  bookHe: string;
  at: number;
}
export interface ReadState {
  last: ReadEntry | null;
  marks: ReadEntry[];
  /** אחוז גלילה לפי "code/unit" */
  pos: Record<string, number>;
}

const EMPTY: ReadState = { last: null, marks: [], pos: {} };

export const sifreiReadStore = createLocalStore<ReadState>("sefer:sifrei-read", EMPTY, (raw) => {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<ReadState>;
  const ok = (e: unknown): e is ReadEntry => !!e && typeof (e as ReadEntry).code === "string" && typeof (e as ReadEntry).unit === "string";
  return {
    last: ok(r.last) ? r.last : null,
    marks: Array.isArray(r.marks) ? r.marks.filter(ok) : [],
    pos: r.pos && typeof r.pos === "object" && !Array.isArray(r.pos) ? (r.pos as Record<string, number>) : {},
  };
});

export const entryKey = (e: { code: string; unit: string }) => `${e.code}/${e.unit}`;

export function saveLast(e: Omit<ReadEntry, "at">): void {
  const cur = sifreiReadStore.get().last;
  if (cur && entryKey(cur) === entryKey(e) && Date.now() - cur.at < 60_000) return;
  sifreiReadStore.set((s) => ({ ...s, last: { ...e, at: Date.now() } }));
}

export function savePos(e: { code: string; unit: string }, pct: number): void {
  const k = entryKey(e);
  const v = Math.max(0, Math.min(100, Math.round(pct)));
  if (sifreiReadStore.get().pos[k] === v) return;
  const pos = { ...sifreiReadStore.get().pos, [k]: v };
  const keys = Object.keys(pos);
  if (keys.length > 1200) delete pos[keys[0]];
  sifreiReadStore.set((s) => ({ ...s, pos }));
}

/** הוספה/הסרה של סימנייה; מחזיר true אם נוספה */
export function toggleMark(e: Omit<ReadEntry, "at">): boolean {
  let added = false;
  sifreiReadStore.set((s) => {
    if (s.marks.some((m) => entryKey(m) === entryKey(e))) return { ...s, marks: s.marks.filter((m) => entryKey(m) !== entryKey(e)) };
    added = true;
    return { ...s, marks: [{ ...e, at: Date.now() }, ...s.marks].slice(0, 200) };
  });
  return added;
}
