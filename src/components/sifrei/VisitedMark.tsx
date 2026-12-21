"use client";

import { entryKey, sifreiReadStore } from "@/lib/sifrei-reading";

/** ✓ ליד יחידה שנקראה (גלילה ≥ 85%) */
export default function VisitedMark({ code, unit }: { code: string; unit: string }) {
  const pct = sifreiReadStore.use().pos[entryKey({ code, unit })];
  if (!pct || pct < 85) return null;
  return <span className="text-sm font-bold text-gold" title="נקרא" aria-label="נקרא">✓</span>;
}
