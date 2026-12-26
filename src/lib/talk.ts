import { bareHebrew, markSages } from "./reading-tools";
import { stripHtml } from "./text-utils";
import { sugyaOutline, type SugyaNode } from "./study-maps";

/** מי מדבר בתחילת הקטע: השם הראשון שצמוד לפועל של אמירה. זיהוי אוטומטי */
export function speakerOf(html: string): string | null {
  const m = /<span class="sage-link"[^>]*>([^<]+)<\/span>/.exec(markSages(html));
  if (!m) return null;
  const all = markSages(html), before = bareHebrew(stripHtml(all.slice(0, m.index))).trim(), after = bareHebrew(stripHtml(all.slice(m.index + m[0].length))).trim();
  if (before.split(/\s+/).filter(Boolean).length > 4) return null;
  const said = /(^|\s)(ו?אמר|מתיב|בעי|תני|מתקיף|קמיפלגי|איתיביה|מותיב)(\s+(ליה|לה|להו))?$/.test(before) || /^(ו?אמר|אומר|בעי|תני|אמרי)(?![א-ת])/.test(after);
  return said ? bareHebrew(m[1]).replace(/\s+/g, " ") : null;
}

export interface Turn { who: string | null; node: SugyaNode | null }
/** לכל קטע: מי דובר, ומה תפקידו בסוגיה */
export function talkMap(segments: { n: number; label: string; html: string }[]): Map<number, Turn> {
  const o = new Map(sugyaOutline(segments).map((x) => [x.n, x]));
  return new Map(segments.map((s) => [s.n, { who: speakerOf(s.html), node: o.get(s.n) ?? null }]));
}
export const ASKS = new Set(["question", "objection"]), REPLIES = new Set(["answer", "proof", "refutation", "conclusion"]);
