import data from "@/data/machzor.json";

export interface MachzorService { id: string; he: string; parts: [ref: string, he: string][] }
export interface MachzorBook { id: string; en: string; he: string; cover: string; about: string; version: string; services: MachzorService[] }

/** תוכן העניינים של המחזורים, הסליחות ותשעה באב (scripts/gen-machzor.mjs) */
export const MACHZORIM = data as unknown as MachzorBook[];
export const getMachzor = (id: string) => MACHZORIM.find((b) => b.id === id) ?? null;

/** המחזור ששייך לימים האלה: סליחות מב׳ באלול (מנהג הספרדים), ראש השנה, יום הכיפורים ותשעה באב */
export function machzorNow(month: string, day: number): MachzorBook | null {
  const id = month === "Elul" ? (day === 29 ? "rosh-hashana" : day >= 2 ? "selichot" : "") : month === "Tishri" ? (day <= 2 ? "rosh-hashana" : day <= 8 ? "selichot" : day <= 10 ? "yom-kippur" : "") : month === "Av" && day >= 8 && day <= 10 ? "tisha-beav" : "";
  return id ? getMachzor(id) : null;
}
