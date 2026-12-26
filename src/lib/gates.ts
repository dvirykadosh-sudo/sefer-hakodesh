import DATA from "@/data/gates.json";
import { bookHe, hebNumeral } from "./story-labels";

/** שערי לימוד: לקט פסוקים לפי נושא. הפסוקים נחתכו מנוסח המסורה, וההסבר נכתב לאתר */
export interface GateItem { t: string; b: string; c: number; n: number; v: string; x: string; /** מי מפרש, כשהציטוט אינו הפסוק */ by?: string; /** מקור שאינו פסוק, במבנה הכתובת של Sefaria */ r?: string }
export interface Gate { id: string; t: string; sub: string; intro: string; /** מקור אחד לכל השער */ src?: string; /** מילון או הסבר בלי ציטוט */ plain?: boolean; /** קבוצה בדף השערים */ g?: string; /** תוכן הלכתי: מוצגת הפניה לרב */ rab?: boolean; parts: { h: string; items: GateItem[] }[] }
export const GATES = DATA as Gate[];
const OLD: Record<string, string> = { verses: "מידות", middot: "מידות", talks: "תנ״ך", friends: "מידות", kings: "תנ״ך", women: "תנ״ך", places: "תנ״ך", prophets: "תנ״ך", rashi: "מפרשים", melachot: "הלכה", faq: "הלכה", court: "הלכה", deeds: "הלכה", chain: "הלכה", blessings: "תפילה", tefilla: "תפילה", amidah: "תפילה", seder: "חגים", elul: "חגים", customs: "חגים", mishkan: "מקדש", gemara: "תלמוד", measures: "תלמוד", start: "כיתה", life: "משפחה", "learning-women": "משפחה", age: "משפחה" };
const ORDER = ["תנ״ך", "מידות", "אמונה", "תפילה", "הלכה", "חגים", "משפחה", "תלמוד", "מפרשים", "לשון", "היסטוריה", "מקדש", "ארץ ישראל", "נוער", "כיתה", "שאלות"];
export const groupOf = (g: Gate) => g.g ?? OLD[g.id] ?? "כיתה";
export const gateGroups = () => { const m = new Map<string, Gate[]>(); for (const g of GATES) { const k = groupOf(g); m.set(k, [...(m.get(k) ?? []), g]); } return [...m].sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0])); };
export const getGate = (id: string) => GATES.find((g) => g.id === id) ?? null;
export const itemRef = (i: GateItem) => `${i.by ? `${i.by} על ` : ""}${bookHe(i.b)} ${hebNumeral(i.c)}, ${hebNumeral(i.n)}`;
export const itemHref = (i: GateItem) => `/study/${encodeURIComponent(`${i.b.replace(/ /g, "_")}.${i.c}.${i.n}`)}`;
export const gateCount = (g: Gate) => g.parts.reduce((a, p) => a + p.items.length, 0);
