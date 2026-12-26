"use client";

import { createLocalStore } from "./local-store";
import { todayIso } from "./progress-date";

export interface KidsState { read: string[]; days: string[]; pics: { d: string; s: string }[]; limit: number; used: { d: string; m: number } }
const base: KidsState = { read: [], days: [], pics: [], limit: 0, used: { d: "", m: 0 } };
/** מה הילד קרא ומה צייר. נשמר במכשיר בלבד */
export const kidsStore = createLocalStore<KidsState>("sefer:kids", base, (raw) => { const r = (raw && typeof raw === "object" ? raw : {}) as Partial<KidsState>, l = <T,>(x: unknown): T[] => (Array.isArray(x) ? (x as T[]) : []); return { read: l<string>(r.read), days: l<string>(r.days), pics: l<{ d: string; s: string }>(r.pics).slice(0, 12), limit: Number(r.limit) || 0, used: r.used && typeof r.used.m === "number" ? r.used : base.used }; });
export const markRead = (id: string) => kidsStore.set((s) => { const d = todayIso(); return { ...s, read: s.read.includes(id) ? s.read : [...s.read, id], days: s.days.includes(d) ? s.days : [...s.days, d] }; });
