// מפות של הפרק מתוך מה שכבר נטען: ציר דורות של המפרשים, מבנה הסוגיה, תורות בלימוד בזוג. פונקציות טהורות.

import type { StudyText } from "./sefaria";
import { APPROX_YEARS } from "./commentators";
import { stripHtml } from "./text-utils";
import { toHebrewNumeral } from "./refs";

/** מאה (לספירה) מתוך שנה: 1105 → 12, 1100 → 11; שנים שליליות — null */
export function centuryOf(year: number | null | undefined): number | null {
  if (typeof year !== "number" || year <= 0) return null;
  return Math.ceil(year / 100);
}
export const centuryLabel = (c: number): string => `המאה ה-${c}`;

export interface TimelineRow {
  en: string;
  he: string;
  year: number | null;
  /** השנה היא הערכה (תקופת חיים) ולא שנת החיבור */
  approx: boolean;
  /** מספר הפירושים בכל קטע (רק קטעים שיש בהם) */
  segments: Record<number, number>;
  total: number;
}
export interface TimelineGroup {
  /** מאה, או null כשהזמן לא ידוע */
  century: number | null;
  rows: TimelineRow[];
}

/** מי פירש איזה קטע, מקובץ לפי מאות מהמוקדם למאוחר (כולל מפרשים שעוד לא נטענו) */
export function chapterTimeline(text: Pick<StudyText, "segments" | "commentary" | "pending" | "commentators">): TimelineGroup[] {
  const rows = new Map<string, TimelineRow>();
  const add = (en: string, he: string, n: number, count: number) => {
    if (!count) return;
    let r = rows.get(en);
    if (!r) {
      const known = text.commentators.find((c) => c.en === en);
      const exact = typeof known?.year === "number" ? known.year : null;
      r = { en, he: known?.he || he || en, year: exact ?? APPROX_YEARS[en]?.from ?? null, approx: exact === null && !!APPROX_YEARS[en], segments: {}, total: 0 };
      rows.set(en, r);
    }
    r.segments[n] = (r.segments[n] ?? 0) + count;
    r.total += count;
  };
  for (const s of text.segments) {
    for (const g of text.commentary[s.n] ?? []) add(g.en, g.he, s.n, g.comments.length);
    for (const p of text.pending[s.n] ?? []) add(p.en, p.he, s.n, p.refs.length);
  }
  const groups = new Map<number | null, TimelineRow[]>();
  for (const r of rows.values()) {
    const c = centuryOf(r.year);
    groups.set(c, [...(groups.get(c) ?? []), r]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => (a === null ? 1 : b === null ? -1 : a - b))
    .map(([century, list]) => ({ century, rows: list.sort((a, b) => (a.year ?? 0) - (b.year ?? 0) || b.total - a.total) }));
}

export type SugyaKind = "source" | "question" | "proof" | "objection" | "answer" | "refutation" | "conclusion" | "halakha";
export const SUGYA_LABELS: Record<SugyaKind, string> = { source: "מקור", question: "שאלה", proof: "ניסיון ראיה", objection: "קושיא", answer: "תירוץ", refutation: "דחייה", conclusion: "מסקנה", halakha: "הלכה" };
/** תירוץ וראיה שייכים למה שלפניהם; שאלה, מקור ומסקנה פותחים ענף חדש */
const DEPTH: Record<SugyaKind, 0 | 1> = { source: 0, question: 0, proof: 1, objection: 0, answer: 1, refutation: 1, conclusion: 0, halakha: 0 };

const SUGYA_PATTERNS: [SugyaKind, RegExp][] = [
  ["conclusion", /(?:^|\s)(?:שמע מינה|תיקו|מסקנא)(?=[\s,.:;?!]|$)/],
  ["halakha", /(?:^|\s)(?:הלכתא|והלכתא|הלכה כ\S+|והלכה כ\S+)(?=[\s,.:;?!]|$)/],
  ["refutation", /(?:^|\s)(?:תיובתא|תיובתיה|לא קשיא דאמר)(?=[\s,.:;?!]|$)/],
  ["answer", /(?:^|\s)(?:לא קשיא|אמר לך|הכי קאמר|הא מני|הכא במאי עסקינן|אלא אמר|חסורי מיחסרא|לעולם)(?=[\s,.:;?!]|$)/],
  ["objection", /(?:^|\s)(?:מיתיבי|איתיביה|איתיבי|מתיב|ורמינהו|ורמינהי|קשיא|והתניא|והתנן|והא תניא|והא תנן|והאמר|מתקיף לה|פריך)(?=[\s,.:;?!]|$)/],
  ["proof", /(?:^|\s)(?:תא שמע|מנא הני מילי|מנא לן|מנלן|דתניא|דתנן|שנאמר)(?=[\s,.:;?!]|$)/],
  ["question", /(?:^|\s)(?:איבעיא להו|בעי|בעא מיניה|מאי טעמא|מאי|מנין|היכי דמי|למה לי|מאי שנא)(?=[\s,.:;?!]|$)/],
  ["source", /(?:^|\s)(?:מתני׳|מתניתין|גמ׳|תנו רבנן|תניא|תנא|תנן|אמר רב|אמר רבי)(?=[\s,.:;?!׳]|$)/],
];

export interface SugyaNode {
  n: number;
  label: string;
  kind: SugyaKind;
  /** מילת המפתח שלפיה זוהה השלב */
  marker: string;
  excerpt: string;
  depth: 0 | 1;
}

/** מבנה הסוגיה לפי מילות המפתח של הגמרא. זיהוי אוטומטי — עוזר התמצאות, לא פירוש. */
export function sugyaOutline(segments: { n: number; label: string; html: string }[]): SugyaNode[] {
  const out: SugyaNode[] = [];
  for (const s of segments) {
    const plain = stripHtml(s.html).replace(/[\u0591-\u05C7]/g, "").replace(/[״"']/g, (c) => (c === "'" ? "׳" : "״")).replace(/\s+/g, " ").trim();
    // רק פתיחת הקטע קובעת את תפקידו
    const head = plain.split(" ").slice(0, 7).join(" ");
    let best: { kind: SugyaKind; at: number; marker: string } | null = null;
    for (const [kind, re] of SUGYA_PATTERNS) {
      const m = re.exec(head);
      if (m && (!best || m.index < best.at)) best = { kind, at: m.index, marker: m[0].trim() };
    }
    if (best) out.push({ n: s.n, label: s.label, kind: best.kind, marker: best.marker, excerpt: plain.slice(0, 90), depth: out.length ? DEPTH[best.kind] : 0 });
  }
  return out;
}

/** לימוד בזוג על מכשיר אחד: מי קורא את הקטע הזה (מתחלפים כל `every` קטעים מנקודת ההתחלה) */
export function pairTurn(names: [string, string], start: number, segment: number, every = 1): { name: string; index: 0 | 1; left: number } {
  const d = Math.max(0, segment - start);
  const index = (Math.floor(d / Math.max(1, every)) % 2) as 0 | 1;
  return { name: names[index], index, left: Math.max(1, every) - (d % Math.max(1, every)) };
}

/** מיקום אדם על ציר הזמן: אחוזים מתוך טווח (לכרטיס המחבר) */
export function lifeBar(birth: number | null | undefined, death: number | null | undefined, from = 800, to = 2000): { start: number; width: number } | null {
  const b = birth ?? (death ? death - 60 : null);
  const d = death ?? (birth ? birth + 60 : null);
  if (b === null || d === null || d < from || b > to) return null;
  const pct = (y: number) => Math.max(0, Math.min(100, ((y - from) / (to - from)) * 100));
  return { start: +pct(b).toFixed(2), width: +Math.max(1.5, pct(d) - pct(b)).toFixed(2) };
}

/** אותיות קטנות להפניות בשולי הדף: א, ב, ג… */
export const marginMark = (i: number): string => toHebrewNumeral(i + 1, false);
