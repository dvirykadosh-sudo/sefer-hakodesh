// מדדי מהירות של הדפים (Web Vitals), נשמרים בדפדפן.

import { createLocalStore } from "./local-store";

export const VITALS = [
  { id: "LCP", he: "התוכן הראשי הופיע", good: 2500, poor: 4000 },
  { id: "INP", he: "תגובה ללחיצה", good: 200, poor: 500 },
  { id: "CLS", he: "קפיצות בפריסה", good: 0.1, poor: 0.25 },
  { id: "TTFB", he: "תגובת השרת", good: 800, poor: 1800 },
];
export type VitalLog = Record<string, { path: string; value: number }[]>;
export const vitalsStore = createLocalStore<VitalLog>("sefer:web-vitals", {});

/** מוסיף מדידה, ושומר את 50 האחרונות לכל מדד */
export function recordVital(log: VitalLog, path: string, id: string, value: number): VitalLog {
  return { ...log, [id]: [...(log[id] ?? []), { path, value }].slice(-50) };
}
