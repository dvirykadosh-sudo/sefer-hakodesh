import MAPS from "@/data/maps.json";

export interface MapPlace { n: string; at: [number, number]; u?: string; x: string }
export interface MapDef { id: string; t: string; f: string; x: string; way: boolean; p: MapPlace[] }
export const ALL_MAPS = MAPS as unknown as MapDef[];
export const getMap = (id: string) => ALL_MAPS.find((m) => m.id === id);

/** קווי חוף ונהרות מקורבים: קו אורך, קו רוחב. מפה סכמטית ללימוד */
const pts = (s: string): [number, number][] => s.trim().split(/\s+/).map((p) => p.split(",").map(Number) as [number, number]);
const MED = pts("20,31.2 29,30.85 29.9,31.2 30.4,31.47 31,31.6 31.85,31.53 32.3,31.27 33.1,31.13 33.8,31.15 34.2,31.32 34.43,31.55 34.54,31.67 34.63,31.82 34.75,32.05 34.89,32.5 34.95,32.83 35.07,32.92 35.1,33.09 35.19,33.27 35.36,33.56 35.47,33.9 35.64,34.12 35.81,34.45 35.9,35 35.76,35.52 35.95,36.05 36.17,36.59 35.5,36.6 34.64,36.79 33.9,36.2 32.83,36.03 32,36.5 30.7,36.88 29.5,36.2 27,36.7 20,37");
const RED = pts("32.55,29.95 32.7,29.6 33.2,28.9 33.6,28.23 34.25,27.73 34.45,27.98 34.52,28.5 34.67,29 34.95,29.55 34.97,29.35 34.8,28.6 34.6,28.05 35.2,27.9 35.5,27.4 36.5,26 34.2,26 33.8,27.25 33.55,27.8 33.1,28.36 32.65,29 32.35,29.6");
const DEAD = pts("35.55,31.76 35.59,31.5 35.55,31.3 35.47,31.05 35.38,31.1 35.42,31.4 35.47,31.7");
const KIN = pts("35.6,32.9 35.65,32.8 35.58,32.71 35.52,32.82");
const GULF = pts("48,30.2 48.6,29.9 49.5,30.2 50.5,29.8 51,28 48.5,28 48,29.4");
const RIVERS = [
  pts("35.63,33.2 35.62,32.9"), pts("35.57,32.71 35.56,32.3 35.54,31.76"),
  pts("31,26 30.8,28.2 31.2,29.6 31.2,30.1 30.75,30.7 30.4,31.47"), pts("31.2,30.1 31.4,30.9 31.85,31.53"),
  pts("38.8,38.8 38.3,36.9 38.2,36.1 39,35.9 40.1,35.3 41,34.4 42.5,33.9 43.8,33.3 44.4,32.5 45.3,31.3 46.5,31 47.4,31 48,30.2"),
  pts("40.2,37.9 42.2,37.2 43.1,36.3 43.7,35 44.4,33.3 45.8,32.6 46.3,31.9 47.4,31"),
];
export const isTall = (f: string) => f === "i" || f === "e";
const FRAME: Record<string, [number, number, number, number]> = { r: [29.5, 28.3, 49.6, 38.3], s: [30.7, 27.6, 36.3, 32.2], i: [34, 30.95, 36.45, 33.5], e: [33.2, 28.1, 36.9, 33.9], j: [34.5, 31.25, 35.7, 31.95], z: [34.1, 31, 36.1, 32.5], b: [42.6, 31.2, 45.9, 33.9] };
const NAMES: [string, number, number, string][] = [["הים הגדול", 33, 33.6, "r"], ["הים הגדול", 34.35, 32.6, "i"], ["הים הגדול", 32.6, 31.65, "s"], ["הים הגדול", 34, 32.6, "e"], ["פרת", 40.6, 34.4, "r"], ["חידקל", 44.6, 34.3, "r"], ["ים סוף", 34.1, 27.75, "s"], ["ים המלח", 35.5, 31.2, "i"], ["כינרת", 35.6, 32.98, "i"], ["ים המלח", 35.5, 31.62, "j"], ["ים המלח", 35.5, 31.35, "z"], ["הים הגדול", 34.4, 32.25, "z"], ["פרת", 43.6, 32.75, "b"], ["חידקל", 45.35, 32.95, "b"]];

export interface Drawn { w: number; h: number; sea: string[]; rivers: string[]; names: { t: string; x: number; y: number }[]; way: string; marks: { x: number; y: number; n: number; t: string; lx: number; ly: number; a: "start" | "middle" | "end" }[] }
/** f אחר מהמפה עצמה: הגדלה של אזור אחד. המספרים נשארים כמו במפה השלמה */
/** כל נקודה אל מקומה במפה, או null מחוץ למסגרת */
export function spot(f: string, at: [number, number], pad = 0): [number, number] | null {
  const [x0, y0, x1, y1] = FRAME[f], k = (isTall(f) ? 620 : 900) / (x1 - x0), ky = k / Math.cos((((y0 + y1) / 2) * Math.PI) / 180), x = (at[0] - x0) * k, y = (y1 - at[1]) * ky;
  return x > pad && y > pad && x < (x1 - x0) * k - pad && y < (y1 - y0) * ky - pad ? [Math.round(x), Math.round(y)] : null;
}
export function drawMap(m: MapDef, f = m.f): Drawn {
  const [x0, y0, x1, y1] = FRAME[f], tall = isTall(f), k = (tall ? 620 : 900) / (x1 - x0), ky = k / Math.cos((((y0 + y1) / 2) * Math.PI) / 180);
  const to = ([x, y]: [number, number]): [number, number] => [Math.round((x - x0) * k * 10) / 10, Math.round((y1 - y) * ky * 10) / 10];
  const path = (l: [number, number][], close: boolean) => `M${l.map((p) => to(p).join(" ")).join("L")}${close ? "Z" : ""}`;
  const w = Math.round((x1 - x0) * k), h = Math.round((y1 - y0) * ky);
  const inside = ([x, y]: [number, number]) => x > x0 && x < x1 && y > y0 && y < y1;
  // תווית לכל מקום, בצד הראשון שלא נוגע בתווית או בסימן אחר
  const FS = 21, boxes: [number, number, number, number][] = m.p.map((p) => { const [x, y] = to(p.at); return [x - 14, y - 14, x + 14, y + 14]; });
  const marks = m.p.map((p, i) => {
    const [x, y] = to(p.at), len = p.n.length * FS * 0.54;
    const opts: [number, number, "start" | "middle" | "end"][] = [[20, 7, "start"], [-20, 7, "end"], [0, -20, "middle"], [0, 34, "middle"], [18, -14, "start"], [-18, -14, "end"], [18, 28, "start"], [-18, 28, "end"], [0, -44, "middle"], [0, 58, "middle"]];
    const box = ([dx, dy, a]: (typeof opts)[number]): [number, number, number, number] => { const s = a === "start" ? x + dx : a === "end" ? x + dx - len : x - len / 2; return [s, y + dy - FS * 0.8, s + len, y + dy + 5]; };
    const free = (b: [number, number, number, number]) => b[0] > 2 && b[2] < w - 2 && b[1] > 2 && b[3] < h - 2 && !boxes.some((c, j) => j !== i && b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]);
    const o = opts.find((q) => free(box(q))) ?? opts[0];
    if (inside(p.at)) boxes.push(box(o));
    return { x, y, n: i + 1, t: p.n, lx: x + o[0], ly: y + o[1], a: o[2] };
  }).filter((k) => inside(m.p[k.n - 1].at));
  return { w, h, sea: [MED, RED, DEAD, KIN, GULF].map((s) => path(s, true)), rivers: RIVERS.map((r) => path(r, false)), names: NAMES.filter((n) => n[3] === f).map(([t, x, y]) => ({ t, x: to([x, y])[0], y: to([x, y])[1] })), way: m.way ? path(m.p.map((p) => p.at), false) : "", marks };
}
