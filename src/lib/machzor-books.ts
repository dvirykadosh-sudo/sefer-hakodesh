import data from "@/data/machzor.json";

export interface MachzorService { id: string; he: string; /** החג, במחזור שיש בו כמה חגים */ g?: string; parts: [ref: string, he: string][] }
export interface MachzorBook { id: string; en: string; he: string; cover: string; about: string; version: string; /** מקור הנוסח, כשאינו Sefaria */ url?: string; services: MachzorService[] }

/** תוכן העניינים של המחזורים, הסליחות ותשעה באב (scripts/gen-machzor.mjs) */
export const MACHZORIM = data as unknown as MachzorBook[];
export const getMachzor = (id: string) => MACHZORIM.find((b) => b.id === id) ?? null;

/** המחזור ששייך לימים האלה: סליחות מב׳ באלול (מנהג הספרדים), ראש השנה, יום הכיפורים ותשעה באב */
export function machzorNow(month: string, day: number): MachzorBook | null {
  const id = month === "Elul" ? (day === 29 ? "rosh-hashana" : day >= 2 ? "selichot" : "") : month === "Tishri" ? (day <= 2 ? "rosh-hashana" : day <= 8 ? "selichot" : day <= 10 ? "yom-kippur" : day >= 14 && day <= 23 ? "shalosh-regalim" : "") : (month === "Nisan" && day >= 14 && day <= 22) || (month === "Sivan" && day >= 5 && day <= 7) ? "shalosh-regalim" : (month === "Tevet" && day === 10) || (/^Adar( II)?$/.test(month) && day === 13) || (month === "Tamuz" && day === 17) ? "selichot" : (month === "Kislev" && day >= 25) || (month === "Tevet" && day <= 3) || (month === "Shevat" && day === 15) || (/^Adar( II)?$/.test(month) && (day === 14 || day === 15)) || (month === "Nisan" && day < 14) || day === 1 || day === 30 ? "moadim" : month === "Av" && day >= 8 && day <= 10 ? "tisha-beav" : "";
  return id ? getMachzor(id) : null;
}

/** הקישור ליום הזה: בשלוש רגלים ישר אל החג, ובמועדים ישר אל התפילה של היום */
export function machzorLink(month: string, day: number): { href: string; he: string } | null {
  const b = machzorNow(month, day);
  if (!b) return null;
  if (b.id === "shalosh-regalim") {
    const g = month === "Nisan" ? "פסח" : month === "Sivan" ? "שבועות" : day >= 22 ? "שמיני עצרת ושמחת תורה" : "סוכות";
    const at = [...new Set(b.services.map((s) => s.g))].indexOf(g);
    return { href: `/machzor/${b.id}#g${at + 1}`, he: `מחזור ל${g}` };
  }
  if (b.id === "moadim") {
    const id = day === 30 || (day === 1 && month !== "Tevet") ? "rosh-chodesh" : month === "Kislev" || month === "Tevet" ? "chanukah" : month === "Shevat" ? "tu-bishvat" : month === "Nisan" ? "nisan" : "purim";
    const s = b.services.find((x) => x.id === id);
    if (s) return { href: `/machzor/${b.id}/${s.id}`, he: s.he };
  }
  return { href: `/machzor/${b.id}`, he: b.he };
}
