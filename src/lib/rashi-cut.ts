import { localComment } from "./comment-store";
import { softName } from "./puzzles";
import { stripHtml } from "./text-utils";
const bare = (s: string) => s.replace(/[\u0591-\u05c7]/g, "");
/** המשפט ברש״י שבו מופיעות המילים, כפי שהוא במקור */
export function rashiCut(ref: string, needle: string): string {
  const [b, c, v] = ref.split("."), l = [localComment(`Rashi on ${b.replace(/_/g, " ")} ${c}:${v}`)].flat(3).map((x) => softName(stripHtml(String(x ?? ""))));
  const hit = l.find((x) => bare(x).includes(needle)); if (!hit) return "";
  const at = bare(hit).indexOf(needle); let i = 0, n = 0; while (n < at) { if (!/[\u0591-\u05c7]/.test(hit[i])) n++; i++; }
  const from = Math.max(0, ...[". ", "; ", ": ", ", "].map((m) => (hit.lastIndexOf(m, i - 1) < 0 ? 0 : hit.lastIndexOf(m, i - 1) + 2)));
  const ends = [/[.;:]/g, /,/g].map((re) => { re.lastIndex = i + needle.length + 4; return re.exec(hit)?.index ?? hit.length; }), end = ends[0] - from < 190 ? ends[0] : ends[1];
  return hit.slice(from, end).trim();
}
