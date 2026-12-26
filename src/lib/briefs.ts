// תקציר ושאלת פתיחה לכל פרק בתנ״ך (content/learn/briefs.json), לפי הכתוב בפרק עצמו
import fs from "node:fs";
import path from "node:path";
export interface Brief { s: string; q: string }
const read = <T,>(f: string, empty: T): T => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "learn", f), "utf8")) as T; } catch { return empty; } };
let briefs: Record<string, (Brief | null)[]> | null = null;
export const bookBriefs = (en: string) => (briefs ??= read<Record<string, (Brief | null)[]>>("briefs.json", {}))[en] ?? [];
export const chapterBrief = (en: string, c: number): Brief | null => bookBriefs(en)[c - 1] ?? null;

export interface ParashaPack { rashi: { r: string; q: string; a: string; t: string }[]; child: { t: string; open: string; body: string[]; end: string; v: string }; lesson: { goal: string; hook: string; text: { v: string; q: string }[]; act: string; close: string; home: string }; topic: { t: string; x: string; v: string[] } }
let packs: ParashaPack[] | null = null;
/** שאלות רש״י, דבר תורה לילד, מערך שיעור ונושא אחד. n = 1 עד 54 */
export const parashaPack = (n: number): ParashaPack | null => (packs ??= read<ParashaPack[]>("parasha.json", []))[n - 1] ?? null;
export interface Quiz { c: number; v: number; q: string; a: string; l: 1 | 2 | 3 }
let bank: Record<string, Quiz[]> | null = null;
export const questionBank = (): Record<string, Quiz[]> => (bank ??= read<Record<string, Quiz[]>>("bank.json", {}));
