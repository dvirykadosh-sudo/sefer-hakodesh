"use client";
import { createLocalStore } from "./local-store";
export interface PackBook { code: string; he: string; p: "torah" | "nach" | "mishnah"; n: number; sha: string }
export const PACK_NAMES = { torah: "כל התורה", nach: "נביאים וכתובים", mishnah: "כל המשנה" } as const;
/** מה שמור במכשיר: שם הספר והחתימה שלו */
export const packsStore = createLocalStore<Record<string, { sha: string; he: string; p: PackBook["p"] }>>("sefer:packs", {});
const CACHE = "packs-v1", url = (code: string) => `/api/packs/${code}`;
export async function sha256(buf: ArrayBuffer): Promise<string> {
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", buf))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
/** מוריד ספר, משווה לחתימה, ושומר רק אם היא זהה */
export async function getBook(b: PackBook): Promise<void> {
  const res = await fetch(url(b.code), { cache: "no-store" });
  if (!res.ok) throw new Error("ההורדה נקטעה. בדקו את החיבור ונסו שוב.");
  const buf = await res.arrayBuffer();
  if ((await sha256(buf)) !== b.sha) throw new Error(`הקובץ של ${b.he} לא הגיע שלם, ולכן לא נשמר. נסו שוב.`);
  await (await caches.open(CACHE)).put(url(b.code), new Response(buf, { headers: { "Content-Type": "application/json" } }));
  packsStore.set((s) => ({ ...s, [b.code]: { sha: b.sha, he: b.he, p: b.p } }));
}
export async function readBook(code: string): Promise<string[][] | null> {
  const r = await (await caches.open(CACHE)).match(url(code)); return r ? ((await r.json()) as string[][]) : null;
}
export async function dropPack(codes: string[]): Promise<void> {
  const c = await caches.open(CACHE); await Promise.all(codes.map((x) => c.delete(url(x))));
  packsStore.set((s) => Object.fromEntries(Object.entries(s).filter(([k]) => !codes.includes(k))));
}
/** ספרים שמורים שהשתנו באתר מאז ההורדה */
export const outdated = (list: PackBook[], have: Record<string, { sha: string }>) => list.filter((b) => have[b.code] && have[b.code].sha !== b.sha);
/** פעם ביום, ברקע: מביא רק את מה שהשתנה */
export async function updatePacks(): Promise<number> {
  const have = packsStore.get(); if (!Object.keys(have).length || !navigator.onLine) return 0;
  const key = "sefer:packs-checked", day = String(Math.floor(Date.now() / 86_400_000)); if (localStorage.getItem(key) === day) return 0;
  const r = await fetch("/api/packs"); if (!r.ok) return 0;
  const l = outdated((await r.json()) as PackBook[], have); for (const b of l) await getBook(b);
  localStorage.setItem(key, day); return l.length;
}
const bare = (s: string) => s.replace(/[\u0591-\u05bd\u05bf-\u05c7]/g, "").replace(/־/g, " ").replace(/[^א-ת ]/g, " ").replace(/\s+/g, " ").trim();
export interface PackHit { code: string; he: string; c: number; v: number; t: string }
/** חיפוש מילה במילה בכל מה שירד, בלי רשת */
export async function searchPacks(q: string, max = 200): Promise<{ total: number; hits: PackHit[] }> {
  const k = bare(q), hits: PackHit[] = []; let total = 0; if (k.length < 2) return { total, hits };
  for (const [code, b] of Object.entries(packsStore.get())) (await readBook(code))?.forEach((c, ci) => c.forEach((t, vi) => { if ((" " + bare(t) + " ").includes(k)) { total++; if (hits.length < max) hits.push({ code, he: b.he, c: ci + 1, v: vi + 1, t }); } }));
  return { total, hits };
}
