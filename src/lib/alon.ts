import "server-only";
import HOL from "@/data/holidays.json";
import KIDS from "@/data/kids.json";
import { shuffle, rng } from "./puzzles";
import { getBook, getIndex, type Block } from "./sifrei";
import { unitEssays, unitForChapter, codeOfEn } from "./sifrei-enrich";
import { GROWN, STORIES, type Story } from "./stories";

export interface Kid { a: string; b: string; m: string; q: [string, string][]; w: string[]; mo: string[]; v: [string, number, number, string]; d: string }
export const KID = KIDS as unknown as Record<string, Kid>;
/** חגים: אותו מבנה כמו פרשה, עם מאמר שנכתב לעלון */
export interface Holiday { id: string; he: string; kid: Kid; story: string; essay: { t: string; m: string; ps: string[] } }
export const HOLIDAYS = HOL as unknown as Holiday[];
/** נושא לעלון או לסיפור: פרשה או חג */
export function kidTopic(id: string): { id: string; he: string; title: string; kid: Kid } | null {
  const h = HOLIDAYS.find((x) => x.id === id);
  if (h) return { id, he: h.he, title: h.he, kid: h.kid };
  const p = parashot().find((x) => x.id === id);
  return p ? { id, he: p.he, title: `פרשת ${p.he}`, kid: KID[id] } : null;
}
export const AGES = [
  { id: "4-6", he: "גיל 4 עד 6", sub: "סיפור קצר, דף צביעה, ספירה ומעקב אחרי אותיות" },
  { id: "6-9", he: "גיל 6 עד 9", sub: "סיפור הפרשה, תפזורת, שאלות וציור לצביעה" },
  { id: "9-12", he: "גיל 9 עד 12", sub: "סיפור והלכה, השלמת פסוק, כתב סתר ותפזורת" },
  { id: "12-16", he: "גיל 12 עד 16", sub: "דילמה מהפרשה, דיון בגמרא ומאמר קצר" },
  { id: "adults", he: "מבוגרים", sub: "מאמר, הלכה, שאלות לשולחן וזמני השבת" },
] as const;
export type Age = (typeof AGES)[number]["id"];

export const parashot = () => (getIndex()?.sections[0]?.books ?? []).flatMap((b) => (b.parashot ?? []).map((p) => ({ code: b.code, book: b.he, ...p })));

/** סיפור והלכה לעלון: קודם מתוך הפרשה עצמה, ואחריו סיפורים אחרים לפי הסדר */
export function alonStory(code: string, id: string, n: number, kids: boolean): Story {
  const ok = STORIES.filter((s) => !kids || !GROWN.has(s.id));
  const mine = ok.filter((s) => codeOfEn(s.book) === code && unitForChapter(code, s.vs[0][0]) === id);
  const rest = shuffle(ok.filter((s) => !mine.includes(s)), rng(code + id));
  return [...mine, ...rest][n % ok.length];
}

export interface AlonEssay { t: string; m: string; ps: { h: boolean; x: string }[]; href: string }
/** מאמר שלם מהפרשה, באורך שמתאים לעמוד. לא מקצרים מאמר: בוחרים אחד שנכנס */
export function alonEssay(code: string, id: string, n: number, min: number, max: number): AlonEssay | null {
  const blocks = getBook(code)?.parashot.find((p) => p.id === id)?.items.flatMap((i) => i.blocks) ?? [];
  const body = (i: number): Block[] => {
    const out: Block[] = [];
    for (let k = i + 1; k < blocks.length && blocks[k].t !== "h2"; k++) out.push(blocks[k]);
    return out;
  };
  const all = unitEssays(code, id).map((e) => {
    const b = body(e.i);
    const ps = b.filter((x) => x.t !== "msg").map((x) => ({ h: x.t === "h3", x: x.x }));
    return { t: e.t, m: b.find((x) => x.t === "msg")?.x ?? e.m, ps, href: `/sifrei/${code}/${id}#b${e.i}`, w: ps.map((x) => x.x).join(" ").split(/\s+/).length };
  }).filter((e) => e.ps.length);
  const fit = all.filter((e) => e.w >= min && e.w <= max);
  const pool = fit.length ? fit : all.filter((e) => e.w <= max).sort((a, b) => b.w - a.w).slice(0, 3);
  return pool.length ? shuffle(pool, rng(id))[n % pool.length] : null;
}

/** כל המאמרים לפרשה עם זמן דיבור משוער, מהקצר לארוך (כ-120 מילים בדקה) */
export function talks(code: string, id: string): { t: string; m: string; href: string; min: number }[] {
  const blocks = getBook(code)?.parashot.find((p) => p.id === id)?.items.flatMap((i) => i.blocks) ?? [];
  return unitEssays(code, id).map((e) => {
    let words = 0;
    for (let k = e.i + 1; k < blocks.length && blocks[k].t !== "h2"; k++) words += blocks[k].x.split(/\s+/).length;
    return { t: e.t, m: e.m, href: `/sifrei/${code}/${id}#b${e.i}`, min: Math.max(1, Math.round(words / 120)) };
  }).sort((a, b) => a.min - b.min);
}

/** כל המאמרים של הפרשה במלואם, לבחירה בעלון אישי */
export function essaysOf(code: string, id: string): AlonEssay[] {
  const blocks = getBook(code)?.parashot.find((p) => p.id === id)?.items.flatMap((i) => i.blocks) ?? [];
  return unitEssays(code, id).map((e) => {
    const b: Block[] = [];
    for (let k = e.i + 1; k < blocks.length && blocks[k].t !== "h2"; k++) b.push(blocks[k]);
    return { t: e.t, m: e.m, ps: b.filter((x) => x.t !== "msg").map((x) => ({ h: x.t === "h3", x: x.x })), href: `/sifrei/${code}/${id}#b${e.i}` };
  }).filter((e) => e.ps.length);
}
