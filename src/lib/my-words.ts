"use client";
import { createLocalStore } from "./local-store";
/** המילון האישי: כל מילה שנפתחה בלימוד או במילון, עם הפירוש הראשון. נשמר במכשיר בלבד */
export interface MyWord { w: string; m: string; r: string; at: number; ok?: number }
export const myWordsStore = createLocalStore<MyWord[]>("sefer:my-words", [], (r) => (Array.isArray(r) ? r.filter((x): x is MyWord => !!x && typeof x === "object" && typeof (x as MyWord).w === "string" && typeof (x as MyWord).m === "string").slice(0, 600) : []));
const key = (s: string) => s.replace(/[^א-ת]/g, "");
const clean = (s: string) => s.replace(/<[^>]*>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
export function noteWord(w: string, defs: string[], r = "") {
  const all = defs.map(clean).filter(Boolean), m = (all.find((d) => /[א-ת]{2}/.test(d) && !/[a-z]{3}/i.test(d)) ?? all[0] ?? "").slice(0, 180);
  if (key(w).length < 2 || !m) return;
  myWordsStore.set((l) => (key(l[0]?.w ?? "") === key(w) ? l : [{ w, m, r: r.replace(/ (\d+[ab]?):/, ".$1.").replace(/:/g, ".").replace(/ /g, "_"), at: Date.now(), ok: l.find((x) => key(x.w) === key(w))?.ok }, ...l.filter((x) => key(x.w) !== key(w))].slice(0, 600)));
}
