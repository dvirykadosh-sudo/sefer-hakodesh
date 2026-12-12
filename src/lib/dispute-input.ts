// ניקוי קלט של מחלוקת שמגיע מהדפדפן — רק שדות ידועים, מחרוזות מקוצצות, ללא HTML.

import type { SeedDispute } from "../data/disputes-seed";

const str = (v: unknown, max: number): string => (typeof v === "string" ? v.replace(/<[^>]*>/g, "").trim().slice(0, max) : "");
const opt = (v: unknown, max: number): string | undefined => str(v, max) || undefined;

export function cleanDisputeInput(raw: unknown): SeedDispute | null {
  if (!raw || typeof raw !== "object") return null;
  const d = raw as Record<string, unknown>;
  const positions = Array.isArray(d.positions) ? d.positions.slice(0, 6) : [];
  return {
    ref: str(d.ref, 120),
    segment: Math.max(1, Math.min(9999, Math.floor(Number(d.segment) || 1))),
    anchorText: opt(d.anchorText, 120),
    topic: str(d.topic, 200),
    question: str(d.question, 1000),
    nafkaMina: str(d.nafkaMina, 1500),
    halakha: opt(d.halakha, 1000),
    positions: positions.map((p) => {
      const pos = (p ?? {}) as Record<string, unknown>;
      const holders = Array.isArray(pos.holders) ? pos.holders.slice(0, 8) : [];
      return {
        label: opt(pos.label, 60),
        summary: str(pos.summary, 1500),
        holders: holders.map((h) => {
          const x = (h ?? {}) as Record<string, unknown>;
          return { slug: str(x.slug, 80), quote: str(x.quote, 2000), sourceRef: opt(x.sourceRef, 200), dibur: opt(x.dibur, 120) };
        }),
      };
    }),
  };
}
