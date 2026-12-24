import DATA from "@/data/families.json";
import { bookHe, hebNumeral } from "./story-labels";

/** אילנות יוחסין מהתנ״ך. כל שם הושווה לפסוק שליד בזמן ההכנה; d הוא הדור */
export interface Person { he: string; d: number; x: string; r?: [string, number, number] }
export interface Family { id: string; t: string; sub: string; people: Person[] }
export const FAMILIES = DATA as unknown as Family[];
export const personRef = (r: [string, number, number]) => `${bookHe(r[0])} ${hebNumeral(r[1])}, ${hebNumeral(r[2])}`;
export const personHref = (r: [string, number, number]) => `/study/${encodeURIComponent(`${r[0].replace(/ /g, "_")}.${r[1]}.${r[2]}`)}`;

export interface Node extends Person { kids: Node[] }
export function tree(people: Person[]): Node[] {
  const top: Node[] = [], path: Node[] = [];
  for (const p of people) {
    const n: Node = { ...p, kids: [] };
    (p.d ? path[p.d - 1].kids : top).push(n);
    path[p.d] = n;
    path.length = p.d + 1;
  }
  return top;
}
