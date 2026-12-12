import { normalizeHebrew } from "./text-utils";
// טיפוסי מחלוקות המשותפים לשרת וללקוח
import type { Era } from "./commentators";

export interface HolderDTO {
  slug: string;
  nameHe: string;
  era: Era;
  quote: string;
  sourceRef: string | null;
  dibur: string | null;
}

export interface PositionDTO {
  id: string;
  order: number;
  label: string;
  summary: string;
  holders: HolderDTO[];
}

export interface DisputeDTO {
  id: string;
  ref: string;
  segment: number;
  anchorText: string | null;
  corpus: string;
  book: string;
  bookHe: string;
  heRef: string;
  topic: string;
  question: string;
  nafkaMina: string;
  halakha: string | null;
  origin: string;
  credit: string | null;
  /** תאריך ההוספה (ISO) */
  createdAt?: string;
  positions: PositionDTO[];
}

/** צבע לפי מיקום השיטה */
export const POSITION_COLORS = ["var(--pos-a)", "var(--pos-b)", "var(--pos-c)", "var(--pos-d)"];

export function positionColor(index: number): string {
  return POSITION_COLORS[index % POSITION_COLORS.length];
}

/** כל המפרשים המופיעים במחלוקת */
export function disputeCommentators(d: DisputeDTO): { slug: string; nameHe: string }[] {
  const seen = new Map<string, string>();
  for (const p of d.positions) for (const h of p.holders) if (!seen.has(h.slug)) seen.set(h.slug, h.nameHe);
  return [...seen].map(([slug, nameHe]) => ({ slug, nameHe }));
}

/** הסרת ניקוד, טעמים ופיסוק לצורך השוואת טקסט */
export function normalizeForMatch(s: string): string {
  return normalizeHebrew(s).replace(/[^\u05D0-\u05EA ]/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * עיגון מחלוקות לקטעים לפי anchorText: אם הקטע השמור אינו מכיל את טקסט העיגון
 * אך קטע אחר מכיל אותו — המחלוקת מוצמדת לקטע ההוא.
 */
export function reanchorDisputes(disputes: DisputeDTO[], segments: { n: number; html: string }[]): DisputeDTO[] {
  const norm = segments.map((s) => ({ n: s.n, t: normalizeForMatch(s.html) }));
  return disputes.map((d) => {
    if (!d.anchorText) return d;
    const a = normalizeForMatch(d.anchorText);
    if (!a) return d;
    const current = norm.find((s) => s.n === d.segment);
    if (current?.t.includes(a)) return d;
    const hit = norm.find((s) => s.t.includes(a));
    return hit ? { ...d, segment: hit.n } : d;
  });
}
