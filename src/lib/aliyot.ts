import data from "@/data/aliyot.json";

/** [פרק, פסוק, עד פרק, עד פסוק] */
export type Aliyah = [number, number, number, number];
export const ALIYAH_NAMES = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שביעי"];
export const aliyotOf = (code: string, unit: string): Aliyah[] => (data as unknown as Record<string, Aliyah[]>)[`${code}/${unit}`] ?? [];

export const shnayimCount = (m: number[] | undefined) => (m ?? []).reduce((n, x) => n + (x & 1) + ((x >> 1) & 1) + ((x >> 2) & 1), 0);
export function toggleShnayim(all: Record<string, number[]>, key: string, i: number, bit: number): Record<string, number[]> {
  const m = Array.from({ length: 7 }, (_, k) => all[key]?.[k] ?? 0);
  m[i] ^= bit;
  return { ...all, [key]: m };
}
