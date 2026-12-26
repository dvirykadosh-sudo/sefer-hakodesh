import "server-only";
import { TANNAIM } from "@/data/tannaim";
import { allMishnayot, type MishnahRef } from "./mishnah-local";
const bare = (s: string) => s.replace(/<[^>]+>/g, "").replace(/[\u0591-\u05c7]/g, "").replace(/(^|[^א-ת])ר['׳]/g, "$1רבי");
export interface Tanna { n: string; era: string; place: string; x: string; count: number; seder: [string, number][]; top: string; samples: MishnahRef[] }
let mem: Tanna[] | null = null;
/** כמה משניות מזכירות כל תנא, באילו סדרים, ושלוש משניות קצרות שהוא מופיע בהן */
export function tannaim(): Tanna[] {
  if (mem) return mem;
  const all = allMishnayot().map((x) => ({ x, t: bare(x.t) })), seders = [...new Set(all.map((a) => a.x.b.group))];
  return (mem = TANNAIM.map(([n, era, place, x, re]) => {
    const r = new RegExp(re), hit = all.filter((a) => r.test(a.t)), books = new Map<string, number>();
    for (const h of hit) books.set(h.x.b.he, (books.get(h.x.b.he) ?? 0) + 1);
    const short = [...hit].sort((a, b) => Math.abs(a.t.length - 110) - Math.abs(b.t.length - 110)), samples: MishnahRef[] = [];
    for (const h of short) if (samples.length < 3 && !samples.some((s) => s.b === h.x.b && hit.length > 6)) samples.push(h.x);
    return { n, era, place, x, count: hit.length, seder: seders.map((s) => [s, hit.filter((h) => h.x.b.group === s).length]), top: [...books].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "", samples };
  }));
}
