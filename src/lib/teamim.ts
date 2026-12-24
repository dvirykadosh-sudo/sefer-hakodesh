import TEAMIM from "@/data/teamim.json";

export interface Taam { c: string; a: string; s: string; k: string; x: string; n: number; e: [string, string][] }
export const ALL_TEAMIM = TEAMIM as unknown as Taam[];
const by = new Map(ALL_TEAMIM.map((t) => [String.fromCharCode(parseInt(t.c, 16)), t]));
/** הטעם של כל מילה בפסוק. במילה עם כמה טעמים נלקח האחרון, ובסוף הפסוק סוף פסוק */
export function readVerse(v: string): { w: string; t: Taam | null }[] {
  const ws = v.split(/\s+/).filter((w) => /[א-ת]/.test(w));
  return ws.map((w, i) => {
    if (i === ws.length - 1) return { w, t: by.get("\u05c3") ?? null };
    const marks = [...w].map((ch) => by.get(ch)).filter((t): t is Taam => !!t && t.c !== "05C3");
    return { w, t: marks.at(-1) ?? null };
  });
}
