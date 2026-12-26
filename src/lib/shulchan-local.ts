import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
/** אורח חיים השלם, שמור אצלנו (מגיני ארץ, למברג תרנ״ג, נחלת הכלל). הגהת הרמ״א מסומנת במקור ב-small */
let data: Record<string, string[]> | null = null;
export const orachChayim = (): Record<string, string[]> => (data ??= JSON.parse(gunzipSync(readFileSync(join(process.cwd(), "content", "halacha", "oc.json.gz"))).toString("utf8")));
const clean = (s: string) => s.replace(/<br\s*\/?>/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").replace(/ ([:.,])/g, "$1").trim();
export interface Seif { n: number; bits: { rema: boolean; t: string }[]; gloss: boolean }
export interface Siman { n: number; title: string; seifim: Seif[] }
export function siman(n: number): Siman | null {
  const l = orachChayim()[n]; if (!l) return null;
  const title = clean(/^\s*<b>([\s\S]*?)<\/b>/.exec(l[0])?.[1] ?? "").replace(/\.? ?ובו .*סעי.*$/, "").replace(/[.:]$/, "");
  return { n, title, seifim: l.map((x, i) => {
    const body = i ? x : x.replace(/^\s*<b>[\s\S]*?<\/b>/, "");
    const bits = body.split(/(<small>[\s\S]*?<\/small>)/).map((p) => ({ rema: p.startsWith("<small>"), t: clean(p).replace(/^:$/, "") })).filter((b) => b.t);
    return { n: i + 1, bits, gloss: bits.some((b) => b.rema && isGloss(b.t)) };
  }) };
}
/** הגהה של ממש, ולא רק ציון מקור בסוגריים */
export const isGloss = (t: string) => !/^\(?[^()]*\)?[:.]?$/.test(t) || /^הג/.test(t) ? /הג(ה|״ה|"ה)|נוהג|נהג|מנהג|יש |וכן |ואין |ואם /.test(t) : /נוהג|נהג|מנהג|ויש |ואין /.test(t);
export const seifText = (n: number, s: number) => siman(n)?.seifim[s - 1] ?? null;
