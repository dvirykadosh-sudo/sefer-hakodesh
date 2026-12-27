import "server-only";
import { MINHAGIM } from "@/data/minhagim";
import type { KnowAnswer } from "./ask";
import { knowOf, knowSource, matchKnow, stem, whoIsNick, type Know, type Nick } from "./know";
/** הופך ערך מן המאגר לתשובה: משפט, פסקה עם המקור, והרחבה */
const PAGE: Record<Know["c"], [string, string, string]> = { concept: ["מושג", "/concepts", "לכל המושגים"], why: ["טעם של מנהג", "/why", "לכל שאלות ה״למה״"], when: ["מתי מותר", "/when", "לכל שאלות ״מתי מותר״"], mood: ["לפי מה שמרגישים", "/feel", "לכל המצבים"], do: ["מצווה", "/situations", "למצוות לפי מצב"] };
const toks = (s: string) => s.replace(/[^א-ת ]/g, " ").split(" ").filter((w) => w.length > 3).map(stem);
export function toAnswer(k: Know): KnowAnswer {
  const [label, href, all] = PAGE[k.c], mine = toks(k.t);
  const customs = k.c === "why" || k.c === "when" ? MINHAGIM.filter(([, t]) => { const l = toks(t); return l.length > 0 && l.filter((x) => mine.includes(x)).length >= Math.min(2, l.length); }).slice(0, 2).map(([, t, s, a, n, f]) => ({ t, s, a, href: `/study/Shulchan_Arukh,_Orach_Chayim.${n}.${f}` })) : [];
  const near = knowOf(k.c).filter((x) => x.g === k.g), at = near.findIndex((x) => x.t === k.t);
  return { label, t: k.t, x: k.x, ok: k.ok, no: k.no, sides: k.sides ?? [], sources: (k.refs ?? [k.ref]).flatMap((r) => { const s = knowSource(r); return s ? [{ he: s.he, href: s.href, v: s.v.map((v) => ({ n: String(v.n), t: v.t })) }] : []; }), page: [href, all], customs, more: [1, 2, 3, 4].map((i) => near[(at + i) % near.length]?.t).filter((t, i, l): t is string => !!t && t !== k.t && l.indexOf(t) === i).map((t) => (k.c === "mood" ? `אני מרגיש ${t}` : t)) };
}
export function answerKnow(q: string): { nick?: Nick; know?: KnowAnswer; href?: string; hrefLabel?: string; stop?: boolean } | null {
  const n = whoIsNick(q);
  if (n) { const s = knowSource(n.ref); return { nick: n, href: s?.href ?? "/nicknames", hrefLabel: s ? `למקור: ${s.he} ←` : "לכל הכינויים ←" }; }
  const k = matchKnow(q);
  return k ? { know: toAnswer(k), stop: k.c === "mood" } : null;
}
