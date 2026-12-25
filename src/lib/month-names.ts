import { isLeap, type HDate } from "./hebrew-year";

const N: [RegExp, string][] = [[/^Tish/, "תשרי"], [/^(Hesh|Mar)/, "חשוון"], [/^Kis/, "כסלו"], [/^Tev/, "טבת"], [/^Sh/, "שבט"], [/^Nis/, "ניסן"], [/^Iy/, "אייר"], [/^Siv/, "סיוון"], [/^Tam/, "תמוז"], [/^Av/, "אב"], [/^El/, "אלול"]];
export const hebrewMonthName = (h: HDate): string => h.m.startsWith("Adar") ? (isLeap(h.y) ? (h.m === "Adar I" ? "אדר א׳" : "אדר ב׳") : "אדר") : N.find(([r]) => r.test(h.m))?.[1] ?? h.m;
