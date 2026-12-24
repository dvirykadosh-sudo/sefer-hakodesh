"use client";

import { createLocalStore } from "./local-store";

export interface SiddurPrefs {
  scale: number;
  ins: boolean;
  /** all: הכול מוצג ומה שלא נאמר היום מעומעם; today: רק מה שנאמר היום */
  show: "all" | "today";
  speed: number;
  last: { g: string; p: string } | null;
  favs: { g: string; p: string; he: string }[];
}
const base: SiddurPrefs = { scale: 1, ins: true, show: "all", speed: 3, last: null, favs: [] };
export const siddurPrefs = createLocalStore<SiddurPrefs>("sefer:siddur", base, (raw) => ({ ...base, ...(raw && typeof raw === "object" ? (raw as Partial<SiddurPrefs>) : {}) }));
