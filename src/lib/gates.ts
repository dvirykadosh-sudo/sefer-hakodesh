import DATA from "@/data/gates.json";
import { bookHe, hebNumeral } from "./story-labels";

/** שערי לימוד: לקט פסוקים לפי נושא. הפסוקים נחתכו מנוסח המסורה, וההסבר נכתב לאתר */
export interface GateItem { t: string; b: string; c: number; n: number; v: string; x: string }
export interface Gate { id: string; t: string; sub: string; intro: string; parts: { h: string; items: GateItem[] }[] }
export const GATES = DATA as Gate[];
export const getGate = (id: string) => GATES.find((g) => g.id === id) ?? null;
export const itemRef = (i: GateItem) => `${bookHe(i.b)} ${hebNumeral(i.c)}, ${hebNumeral(i.n)}`;
export const itemHref = (i: GateItem) => `/study/${encodeURIComponent(`${i.b.replace(/ /g, "_")}.${i.c}.${i.n}`)}`;
export const gateCount = (g: Gate) => g.parts.reduce((a, p) => a + p.items.length, 0);
