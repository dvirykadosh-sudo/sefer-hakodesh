"use client";
// נגן ההאזנה היחיד של האתר: תור שנשמר, מהירות אחת, מקשי מסך הנעילה, והדגשת המילה הנקראת.
import { useSyncExternalStore } from "react";
import { hebrewVoice, ttsSupported } from "./browser-tools";
import { createLocalStore } from "./local-store";
import { sayText, srcIndex } from "./pronounce";
import { settingsStore } from "./reader";

export interface Track { t: string; h: string; sel?: string; parts: string[] }
export const listenRate = createLocalStore<number>("sefer:listen-rate", 0.9, (r) => (typeof r === "number" && r >= 0.4 && r <= 1.8 ? r : 0.9));
export const ownWords = createLocalStore<Record<string, string>>("sefer:pronounce", {});
const isTrack = (x: unknown): x is Track => { const v = x as Track; return !!v && typeof v.t === "string" && typeof v.h === "string" && v.h.startsWith("/") && Array.isArray(v.parts) && v.parts.every((p) => typeof p === "string"); };
export const queueStore = createLocalStore<Track[]>("sefer:listen-queue", [], (r) => (Array.isArray(r) ? r.filter(isTrack).slice(0, 30) : []));

export interface Now { i: number; p: number; on: boolean; w: number; msg: string }
let now: Now = { i: 0, p: 0, on: false, w: -1, msg: "" };
const subs = new Set<() => void>(), off: Now = { ...now };
const put = (n: Partial<Now>) => { now = { ...now, ...n }; subs.forEach((f) => f()); media(); };
export const useNow = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => now, () => off);

let run = 0, silent: HTMLAudioElement | null = null, stopAt = 0, guess: ReturnType<typeof setTimeout> | undefined;
export const sleepIn = (min: number) => { stopAt = min ? Date.now() + min * 60_000 : 0; };

/** צליל שקט בלולאה: בלעדיו הטלפון אינו מציג פקדים במסך הנעילה */
function hush(on: boolean) {
  if (!on) return silent?.pause();
  if (!silent) {
    const n = 8000, b = new DataView(new ArrayBuffer(44 + n)), s = (o: number, t: string) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
    s(0, "RIFF"); b.setUint32(4, 36 + n, true); s(8, "WAVEfmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); s(36, "data"); b.setUint32(40, n, true);
    for (let i = 0; i < n; i++) b.setUint8(44 + i, 128);
    silent = new Audio(URL.createObjectURL(new Blob([b.buffer], { type: "audio/wav" }))); silent.loop = true;
  }
  silent.play().catch(() => {});
}
function media() {
  const ms = typeof navigator === "undefined" ? undefined : navigator.mediaSession, t = queueStore.get()[now.i]; if (!ms) return;
  const set = (a: MediaSessionAction, f: (() => void) | null) => { try { ms.setActionHandler(a, f); } catch { /* הפעולה לא נתמכת */ } };
  if (!t) { ms.playbackState = "none"; return; }
  ms.metadata = new MediaMetadata({ title: t.t, artist: "ספר הקודש" }); ms.playbackState = now.on ? "playing" : "paused";
  set("play", () => resume()); set("pause", pause); set("stop", pause); set("nexttrack", () => step(1)); set("previoustrack", () => step(-1));
}
function speak(i: number, p: number): void {
  const id = ++run, q = queueStore.get(), t = q[i]; clearTimeout(guess);
  if (!t) { hush(false); return put({ on: false, w: -1 }); }
  if (p >= t.parts.length) return q[i + 1] ? speak(i + 1, 0) : (hush(false), put({ i, p: 0, on: false, w: -1 }));
  if (stopAt && Date.now() > stopAt) { stopAt = 0; hush(false); return put({ on: false, w: -1, msg: "ההאזנה נעצרה לפי הטיימר." }); }
  const src = t.parts[p], said = sayText(src, ownWords.get()), u = new SpeechSynthesisUtterance(said.text), v = hebrewVoice(settingsStore.get().ttsVoice || undefined);
  put({ i, p, on: true, w: -1, msg: "" });
  u.lang = "he-IL"; u.rate = listenRate.get(); if (v) u.voice = v;
  const follow = (k: number) => { if (id !== run || k >= said.at.length) return; put({ w: said.at[k][1] }); guess = setTimeout(() => follow(k + 1), ((said.at[k + 1]?.[0] ?? said.at[k][0] + 5) - said.at[k][0] + 1) * (62 / u.rate)); };
  u.onstart = () => { guess = setTimeout(() => follow(0), 700); };
  u.onboundary = (e) => { if (id !== run || (e.name && e.name !== "word")) return; clearTimeout(guess); put({ w: srcIndex(said.at, e.charIndex) }); };
  u.onend = () => { if (id === run) speak(i, p + 1); };
  u.onerror = () => { if (id === run) { clearTimeout(guess); hush(false); put({ on: false, w: -1, msg: "ההקראה נעצרה. אפשר לנסות שוב." }); } };
  speechSynthesis.cancel(); speechSynthesis.speak(u); hush(true);
}
const ready = () => {
  if (!ttsSupported()) { put({ msg: "בדפדפן הזה אין הקראה." }); return false; }
  const l = speechSynthesis.getVoices(); if (l.length && !hebrewVoice()) { put({ msg: "במכשיר הזה אין קול בעברית. אפשר להוסיף קול בהגדרות המכשיר." }); return false; }
  return true;
};
export function play(t: Track, from = 0) {
  if (!t.parts.length || !ready()) return;
  const q = queueStore.get(), at = q.findIndex((x) => x.h === t.h);
  if (at >= 0) { queueStore.set(q.map((x, k) => (k === at ? t : x))); return speak(at, from); }
  const k = q.length ? Math.min(now.i + 1, q.length) : 0;
  queueStore.set([...q.slice(0, k), t, ...q.slice(k)].slice(0, 30)); speak(k, from);
}
export function add(t: Track): boolean { const q = queueStore.get(); if (!t.parts.length || q.length >= 30 || q.some((x) => x.h === t.h)) return false; queueStore.set([...q, t]); put({}); return true; }
export function pause() { run++; clearTimeout(guess); speechSynthesis?.cancel(); hush(false); put({ on: false, w: -1 }); }
export function resume() { if (ready()) speak(Math.min(now.i, Math.max(0, queueStore.get().length - 1)), now.p); }
export function step(d: number) { const t = queueStore.get()[now.i]; if (!t) return; const p = now.p + d; if (p < 0) return speak(Math.max(0, now.i - 1), 0); speak(now.i, p); }
export const goTrack = (i: number) => { if (ready()) speak(i, 0); };
export function drop(i: number) { const was = now.on; if (i === now.i) pause(); queueStore.set((q) => q.filter((_, k) => k !== i)); if (i < now.i) put({ i: now.i - 1 }); else if (i === now.i) { put({ i: Math.min(i, Math.max(0, queueStore.get().length - 1)), p: 0 }); if (was && queueStore.get().length > i) speak(i, 0); } }
export function clearQueue() { pause(); queueStore.set([]); put({ i: 0, p: 0, msg: "" }); }
export function setRate(r: number) { listenRate.set(r); if (now.on) speak(now.i, now.p); }

/** הפסקאות שמקריאים באזור מסוים בדף */
export const partsIn = (sel: string) => [...document.querySelectorAll<HTMLElement>(`${sel} :is(h2, h3, p, li)`)].filter((e) => !e.closest(".no-print, [data-no-listen]") && !e.querySelector("p, li, h2, h3") && e.textContent?.trim() && e.getClientRects().length);
