// כל המשנה, מהדורת ראם, וילנא (נחלת הכלל), שמורה אצלנו. המבואות והתקצירים ב-content/learn/mishnah.json
import fs from "node:fs";
import path from "node:path";
import { BOOKS, type Book } from "./catalog";
import { toHebrewNumeral } from "./refs";
export const TRACTATES = BOOKS.filter((b) => b.corpus === "MISHNAH");
const books = new Map<string, string[][]>();
export const slugOf = (b: Book) => b.en.replace(/ /g, "_");
export const tractate = (slug: string) => TRACTATES.find((b) => slugOf(b) === slug || slugOf(b) === `Mishnah_${slug}` || slugOf(b) === `Pirkei_${slug}`);
export function mishnahText(b: Book): string[][] {
  if (!books.has(b.en)) { try { books.set(b.en, JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "mishnah", `${slugOf(b)}.json`), "utf8")) as string[][]); } catch { books.set(b.en, []); } }
  return books.get(b.en)!;
}
export interface TractateNotes { i: string; k: string[]; ch: { c: number; s: string }[] }
let notes: Record<string, TractateNotes> | null = null;
export function tractateNotes(b: Book): TractateNotes | null {
  if (!notes) { try { notes = JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "learn", "mishnah.json"), "utf8")) as Record<string, TractateNotes>; } catch { notes = {}; } }
  return notes[b.en] ?? null;
}
export interface MishnahRef { b: Book; c: number; m: number; t: string }
let flat: MishnahRef[] | null = null;
export const allMishnayot = () => (flat ??= TRACTATES.flatMap((b) => mishnahText(b).flatMap((c, i) => c.map((t, k) => ({ b, c: i + 1, m: k + 1, t })))));
export const mishnahHe = (x: MishnahRef) => `${x.b.he.replace(/^משנה /, "")}, פרק ${toHebrewNumeral(x.c)}, משנה ${toHebrewNumeral(x.m)}`;
export const mishnahHref = (x: MishnahRef) => `/study/${slugOf(x.b)}.${x.c}.${x.m}`;
/** משנה ליום: מתקדם ברצף מתחילת ברכות, אותו מקום לכולם */
export function dayMishnah(iso: string, per = 2): { at: number; list: MishnahRef[] } {
  const l = allMishnayot(); if (!l.length) return { at: 0, list: [] };
  const day = Math.floor(Date.parse(`${iso}T00:00:00Z`) / 86_400_000) - 20_726, at = (((day * per) % l.length) + l.length) % l.length;
  return { at, list: Array.from({ length: per }, (_, i) => l[(at + i) % l.length]) };
}
const FIN: Record<string, string> = { ך: "כ", ם: "מ", ן: "נ", ף: "פ", ץ: "צ" };
/** פרקים שמתחילים באותיות השם, אות אחר אות, ופרקים שונים לאותיות שחוזרות */
export function byLetters(name: string): { letter: string; x: MishnahRef; n: number }[] {
  const seen = new Map<string, number>(), firsts = allMishnayot().filter((x) => x.m === 1);
  return [...name.replace(/[^א-ת]/g, "")].slice(0, 40).flatMap((l) => {
    const k = FIN[l] ?? l, opts = firsts.filter((x) => x.t.replace(/<[^>]*>/g, "").replace(/[^א-ת]/g, "")[0] === k).sort((a, b) => mishnahText(a.b)[a.c - 1].length - mishnahText(b.b)[b.c - 1].length);
    if (!opts.length) return [];
    const i = seen.get(k) ?? 0; seen.set(k, i + 1);
    const x = opts[i % opts.length];
    return [{ letter: l, x, n: mishnahText(x.b)[x.c - 1].length }];
  });
}
