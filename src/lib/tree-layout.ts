import { tree, type Family, type Node } from "./families";
export interface Leaf { he: string; x: string; ref: [string, number, number] | null; px: number; py: number; d: number }
export interface Twig { path: string; w: number; d: number }
export interface OliveTree { id: string; t: string; w: number; h: number; leaves: Leaf[]; twigs: Twig[] }
/** השורש למטה, כל דור גבוה מקודמו. ילדים מתפרשים מעל האב */
export function olive(f: Family): OliveTree {
  const roots = tree(f.people), GX = 128, GY = 118, leaves: Leaf[] = [], twigs: Twig[] = []; let slot = 0, deep = 0;
  const size = (n: Node): number => 1 + n.kids.reduce((s, k) => s + size(k), 0);
  const place = (n: Node, d: number): { x: number; y: number } => {
    deep = Math.max(deep, d); const kids = n.kids.map((k) => place(k, d + 1)), x = kids.length ? kids.length === 1 ? kids[0].x + (d % 2 ? 26 : -26) : (kids[0].x + kids.at(-1)!.x) / 2 : (slot++ + 0.5) * GX, y = -d * GY - (n.kids.length ? 0 : (slot % 2) * 30);
    leaves.push({ he: n.he, x: n.x, ref: n.r ?? null, px: x, py: y, d }); n.kids.forEach((k, i) => twigs.push({ path: `M${x} ${y}C${x} ${y - GY * 0.55} ${kids[i].x} ${kids[i].y + GY * 0.55} ${kids[i].x} ${kids[i].y}`, w: Math.min(26, 3.5 + Math.sqrt(size(k)) * 3), d: d + 1 }));
    return { x, y };
  };
  const base = roots.map((r) => place(r, 0)), w = Math.max(slot * GX, 420), top = deep * GY + 90, dx = (w - slot * GX) / 2, mid = base.reduce((s, b) => s + b.x, 0) / base.length;
  for (const b of base) twigs.unshift({ path: `M${mid} 120C${mid} 60 ${b.x} 60 ${b.x} ${b.y}`, w: 30, d: 0 });
  return { id: f.id, t: f.t, w, h: top + 130, leaves: leaves.map((l) => ({ ...l, px: Math.round(l.px + dx), py: Math.round(l.py + top) })), twigs: twigs.map((t) => { let n = 0; return { ...t, path: t.path.replace(/-?\d+(\.\d+)?/g, (v) => String(Math.round(Number(v) + (n++ % 2 ? top : dx)))) }; }) };
}
