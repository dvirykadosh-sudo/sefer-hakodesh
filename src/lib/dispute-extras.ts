// עזרים טהורים למחלוקות: מחלוקות דומות, שאלות לדיון, וייצוא (CSV/RSS). נבדקים ב-selftest.

import type { DisputeDTO } from "./disputes";
import { ERA_LABELS } from "./commentators";
import { heRefFromUrl, parseHebrewRef, studyHref } from "./refs";
import { guideFor } from "../data/dispute-guides";

const holders = (d: DisputeDTO) => new Set(d.positions.flatMap((p) => p.holders.map((h) => h.slug)));

/** מחלוקות דומות: מפרשים משותפים (2 נק׳ לכל אחד), אותו ספר (2), אותו תחום (1), אותו דף/פרק (1) */
export function similarDisputes(d: DisputeDTO, all: DisputeDTO[], limit = 4): DisputeDTO[] {
  const mine = holders(d);
  return all
    .filter((x) => x.id !== d.id)
    .map((x) => {
      let s = 0;
      for (const h of holders(x)) if (mine.has(h)) s += 2;
      if (x.book === d.book) s += 2;
      if (x.corpus === d.corpus) s += 1;
      if (x.ref === d.ref) s += 1;
      return { x, s };
    })
    .filter((v) => v.s >= 3)
    .sort((a, b) => b.s - a.s || a.x.heRef.localeCompare(b.x.heRef, "he"))
    .slice(0, limit)
    .map((v) => v.x);
}

/** שאלות לדיון בחברותא — נבנות ממבנה המחלוקת (לא ניסוח חופשי) */
export function discussionQuestions(d: DisputeDTO): string[] {
  const out: string[] = [];
  const names = (i: number) => d.positions[i]?.holders.map((h) => h.nameHe).join(" ו") ?? "";
  if (d.positions.length >= 2) {
    out.push(`מה מכריח את ${names(0)} לפרש כך, ומה ההכרח של ${names(1)}?`);
    out.push(`איזו מילה או ביטוי ב${d.heRef} כל שיטה "שומעת" אחרת?`);
  }
  for (let i = 0; i < d.positions.length && i < 3; i++) out.push(`איך היה ${names(i)} עונה על השיטה האחרת?`);
  if (d.nafkaMina) out.push(`הנפקא מינה: "${d.nafkaMina.slice(0, 90)}${d.nafkaMina.length > 90 ? "…" : ""}" — תנו מקרה מעשי נוסף שבו השיטות יחלקו.`);
  if (d.halakha) out.push("למה לדעתכם נפסקה ההלכה כך? האם יש שיטה שנשארה רלוונטית גם אחרי הפסק?");
  const eras = new Set(d.positions.flatMap((p) => p.holders.map((h) => h.era)));
  if (eras.size > 1) out.push(`המחלוקת חוצה תקופות (${[...eras].map((e) => ERA_LABELS[e]).join(", ")}) — האם האחרונים מכריעים או מוסיפים צד חדש?`);
  return out;
}

/** תא שמתחיל ב-= + - @ מופעל באקסל כנוסחה. גרש לפניו הופך אותו לטקסט, כי חלק מהתוכן מגיע מהציבור */
export const csvText = (v: unknown): string => String(v ?? "").replace(/^(?=[=+\-@\t\r])/, "'");

const csvCell = (v: unknown) => {
  const s = csvText(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** ייצוא CSV: שורה לכל שיטה */
export function disputesToCsv(list: DisputeDTO[]): string {
  const head = ["id", "heRef", "ref", "segment", "topic", "question", "position", "summary", "holders", "nafkaMina", "halakha"];
  const rows = list.flatMap((d) => d.positions.map((p) => [d.id, d.heRef, d.ref, d.segment, d.topic, d.question, p.label, p.summary, p.holders.map((h) => h.nameHe).join("; "), d.nafkaMina, d.halakha ?? ""]));
  return "﻿" + [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\n");
}

export const xmlEscape = (s: string) => xml(s);
const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** RSS 2.0 של המחלוקות (החדשות קודם, אם יש createdAt) */
export function disputesToRss(list: DisputeDTO[], base: string): string {
  const items = list
    .slice(0, 50)
    .map((d) => {
      const link = `${base}/disputes/${encodeURIComponent(d.id)}`;
      const desc = `${d.question} — ${d.positions.map((p) => `${p.label}: ${p.holders.map((h) => h.nameHe).join(", ")}`).join(" | ")}`;
      const date = d.createdAt ? `<pubDate>${new Date(d.createdAt).toUTCString()}</pubDate>` : "";
      return `<item><title>${xml(`${d.topic} (${d.heRef})`)}</title><link>${xml(link)}</link><guid isPermaLink="true">${xml(link)}</guid><description>${xml(desc)}</description>${date}</item>`;
    })
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>ספר הקודש — מפת המחלוקות</title><link>${xml(base)}/disputes</link><description>מחלוקות מפרשים ממופות</description><language>he</language>${items}</channel></rss>`;
}

// ---------------------------------------------------------------------------
// סטטיסטיקה: מי חולק על מי
// ---------------------------------------------------------------------------

export interface PairStat {
  a: string;
  b: string;
  aHe: string;
  bHe: string;
  /** מחלוקות שבהן שניהם משתתפים */
  together: number;
  /** מתוכן — בשיטות שונות */
  disagree: number;
}

/** לכל זוג מפרשים שמופיעים יחד: כמה פעמים, וכמה מהן בשיטות שונות */
export function pairStats(all: DisputeDTO[]): PairStat[] {
  const map = new Map<string, PairStat>();
  for (const d of all) {
    const pos = new Map<string, { i: number; he: string }>();
    d.positions.forEach((p, i) => p.holders.forEach((h) => !pos.has(h.slug) && pos.set(h.slug, { i, he: h.nameHe })));
    const slugs = [...pos.keys()].sort();
    for (let x = 0; x < slugs.length; x++)
      for (let y = x + 1; y < slugs.length; y++) {
        const k = `${slugs[x]}|${slugs[y]}`;
        const e = map.get(k) ?? { a: slugs[x], b: slugs[y], aHe: pos.get(slugs[x])!.he, bHe: pos.get(slugs[y])!.he, together: 0, disagree: 0 };
        e.together++;
        if (pos.get(slugs[x])!.i !== pos.get(slugs[y])!.i) e.disagree++;
        map.set(k, e);
      }
  }
  return [...map.values()].sort((p, q) => q.together - p.together || q.disagree - p.disagree);
}

export interface CommentatorStat {
  slug: string;
  nameHe: string;
  disputes: number;
  /** מספר המפרשים השונים שהוא חולק עליהם */
  opponents: number;
  /** פעמים שהיה בשיטה יחידאה (לבדו בשיטה) */
  alone: number;
}

export function commentatorStats(all: DisputeDTO[]): CommentatorStat[] {
  const m = new Map<string, CommentatorStat & { opp: Set<string> }>();
  for (const d of all) {
    d.positions.forEach((p, i) => {
      for (const h of p.holders) {
        const e = m.get(h.slug) ?? { slug: h.slug, nameHe: h.nameHe, disputes: 0, opponents: 0, alone: 0, opp: new Set<string>() };
        if (!e.opp.has(`#${d.id}`)) {
          e.disputes++;
          e.opp.add(`#${d.id}`);
          if (p.holders.length === 1) e.alone++;
        }
        d.positions.forEach((q, j) => j !== i && q.holders.forEach((o) => e.opp.add(o.slug)));
        m.set(h.slug, e);
      }
    });
  }
  return [...m.values()]
    .map(({ opp, ...e }) => ({ ...e, opponents: [...opp].filter((x) => !x.startsWith("#")).length }))
    .sort((a, b) => b.disputes - a.disputes || b.opponents - a.opponents || a.nameHe.localeCompare(b.nameHe, "he"));
}

/** היריבים העיקריים של מפרש: עם מי הוא חולק הכי הרבה */
export function rivalsOf(slug: string, pairs: PairStat[], limit = 5): { slug: string; nameHe: string; disagree: number; together: number }[] {
  return pairs
    .filter((p) => (p.a === slug || p.b === slug) && p.disagree > 0)
    .map((p) => (p.a === slug ? { slug: p.b, nameHe: p.bHe, disagree: p.disagree, together: p.together } : { slug: p.a, nameHe: p.aHe, disagree: p.disagree, together: p.together }))
    .sort((x, y) => y.disagree - x.disagree || y.together - x.together)
    .slice(0, limit);
}

// ---------------------------------------------------------------------------
// ציר דורות וחידון
// ---------------------------------------------------------------------------

const ERA_ORDER = ["TANNAIM_AMORAIM", "TARGUM", "GEONIM", "RISHONIM", "ACHARONIM", "OTHER"];

/** המחזיקים בשיטות, לפי סדר הדורות — לכל אחד: באיזו שיטה הוא */
export function eraTimeline(d: DisputeDTO): { era: string; holders: { slug: string; nameHe: string; position: number; label: string }[] }[] {
  const groups = new Map<string, { slug: string; nameHe: string; position: number; label: string }[]>();
  d.positions.forEach((p, i) =>
    p.holders.forEach((h) => {
      const era = ERA_ORDER.includes(h.era) ? h.era : "OTHER";
      const list = groups.get(era) ?? [];
      if (!list.some((x) => x.slug === h.slug)) list.push({ slug: h.slug, nameHe: h.nameHe, position: i, label: p.label });
      groups.set(era, list);
    }),
  );
  return ERA_ORDER.filter((e) => groups.has(e)).map((era) => ({ era, holders: groups.get(era)! }));
}

export interface QuizQuestion {
  disputeId: string;
  topic: string;
  heRef: string;
  question: string;
  positionLabel: string;
  summary: string;
  answer: string;
  answerHe: string;
  options: { slug: string; nameHe: string }[];
}

/** "מי אמר?" — שיטה מתוך מחלוקת, והאפשרויות: מי שהחזיק בה + מפרשים שבוודאות לא החזיקו בה (קודם — בני הפלוגתא באותה מחלוקת) */
export function quizQuestion(all: DisputeDTO[], rand: () => number = Math.random): QuizQuestion | null {
  const pool = all.filter((d) => d.positions.length >= 2 && d.positions.some((p) => p.holders.length));
  if (!pool.length) return null;
  const d = pool[Math.floor(rand() * pool.length)];
  const withHolders = d.positions.map((p, i) => ({ p, i })).filter((x) => x.p.holders.length);
  const { p, i } = withHolders[Math.floor(rand() * withHolders.length)];
  const right = p.holders[Math.floor(rand() * p.holders.length)];
  const inPos = new Set(p.holders.map((h) => h.slug));
  const seen = new Set<string>([right.slug]);
  const wrong: { slug: string; nameHe: string }[] = [];
  const add = (slug: string, nameHe: string) => {
    if (wrong.length < 3 && !seen.has(slug) && !inPos.has(slug)) {
      seen.add(slug);
      wrong.push({ slug, nameHe });
    }
  };
  d.positions.forEach((q, j) => j !== i && q.holders.forEach((h) => add(h.slug, h.nameHe)));
  const others = all.flatMap((x) => x.positions.flatMap((q) => q.holders));
  for (let tries = 0; wrong.length < 3 && tries < others.length * 2; tries++) {
    const h = others[Math.floor(rand() * others.length)];
    add(h.slug, h.nameHe);
  }
  const options = [{ slug: right.slug, nameHe: right.nameHe }, ...wrong];
  for (let k = options.length - 1; k > 0; k--) {
    const r = Math.floor(rand() * (k + 1));
    [options[k], options[r]] = [options[r], options[k]];
  }
  return { disputeId: d.id, topic: d.topic, heRef: d.heRef, question: d.question, positionLabel: p.label, summary: p.holders.reduce((t, h) => t.split(h.nameHe).join("…"), p.summary), answer: right.slug, answerHe: right.nameHe, options };
}

/** מחלוקות שהקטע שלהן נמצא בתוך פרשה (לפי ספר, פרק ופסוק) */
export function disputesInParasha(all: DisputeDTO[], p: { book: string; start: [number, number]; end: [number, number] }): DisputeDTO[] {
  const cmp = (a: [number, number], b: [number, number]) => a[0] - b[0] || a[1] - b[1];
  return all.filter((d) => {
    const [book, ch] = d.ref.split(".");
    const pos: [number, number] = [Number(ch), d.segment];
    return book === p.book && !Number.isNaN(pos[0]) && cmp(p.start, pos) <= 0 && cmp(pos, p.end) <= 0;
  });
}

/** מחלוקות בדף גמרא — בשני העמודים (Shabbat.21a / Shabbat.21b) */
export function disputesOnDaf(all: DisputeDTO[], studyRef: string): DisputeDTO[] {
  const daf = studyRef.split(":")[0].replace(/[ab]$/, "");
  return all.filter((d) => /\d[ab]$/.test(d.ref) && d.ref.replace(/[ab]$/, "") === daf);
}

/** מחלוקות קיימות על אותו מקום — כדי לא להציע כפילות */
export function possibleDuplicates<T extends { id: string; ref: string; segment: number; topic: string }>(list: T[], d: { ref: string; segment: number; topic: string }, exclude?: string): { same: T[]; nearby: T[] } {
  const norm = (x: string) => x.replace(/[^\p{L}\p{N} ]/gu, "").trim();
  const words = new Set(norm(d.topic).split(/\s+/).filter((w) => w.length > 2));
  const onRef = list.filter((x) => x.ref === d.ref && x.id !== exclude);
  const same = onRef.filter((x) => x.segment === d.segment || norm(x.topic).split(/\s+/).some((w) => words.has(w)));
  return { same, nearby: onRef.filter((x) => !same.includes(x)) };
}


// ---------------------------------------------------------------------------
// 12ז — תחומים, נושאים, בעלי ברית, גרף רשת ו"מחלוקת השבוע"
// ---------------------------------------------------------------------------

export type DisputeDomain = "הלכה" | "אגדה" | "פרשנות" | "לשון";
export const DISPUTE_DOMAINS: DisputeDomain[] = ["הלכה", "אגדה", "פרשנות", "לשון"];

/** תחום המחלוקת — נגזר מהתוכן (היוריסטיקה): יש פסיקה/ספר הלכה = הלכה; מילים ולשון = לשון; מדרש ואמונה = אגדה; השאר = פרשנות */
export function disputeDomain(d: Pick<DisputeDTO, "corpus" | "halakha" | "topic" | "question" | "nafkaMina">): DisputeDomain {
  const text = `${d.topic} ${d.question}`;
  if (d.corpus === "HALAKHA" || (d.halakha && d.halakha.trim())) return "הלכה";
  if (/פירוש המילה|משמעות המילה|משמעות הביטוי|דקדוק|שורש המילה|לשון הכתוב|מה פירוש/.test(text)) return "לשון";
  if (d.corpus === "MIDRASH" || /אגדה|מדרש|מעשה ב|סיפור|מידות|אמונה|השגחה|נבואה|שכר ועונש|בחירה/.test(text)) return "אגדה";
  return "פרשנות";
}

const TAG_RULES: [string, RegExp][] = [
  ["שבת", /שבת|מלאכ|הוצאה|עירוב|תחום/],
  ["ברכות ותפילה", /ברכ|תפיל|קריאת שמע|שמע ישראל|עמידה/],
  ["ממונות ונזיקין", /ממון|גזל|הלוואה|שומר|נזק|נזיקין|תשלומ|שכירות|קנין/],
  ["טומאה וטהרה", /טומא|טהר|מקוה|נידה|נדה/],
  ["קורבנות ומקדש", /קרבן|מזבח|עולה|חטאת|מקדש|כהן|בית המקדש/],
  ["מועדים", /פסח|סוכה|חנוכה|מצה|יום טוב|ראש השנה|יום כיפור|פורים|שופר|לולב/],
  ["נישואין וגירושין", /קידושין|גט|כתובה|אישות|נישואין|יבום|חליצה/],
  ["כשרות", /בשר|חלב|טריפה|שחיט|כשר|טרפה|תערובת/],
  ["אמונה והשגחה", /אמונה|השגחה|בחירה חופשית|נבואה|שכר ועונש|גאולה|משיח/],
  ["מידות ומוסר", /מידות|צדקה|גאוה|ענוה|לשון הרע|כבוד|חסד|תוכחה/],
  ["ארץ ישראל ושמיטה", /ארץ ישראל|שמיטה|תרומה|מעשר|ערלה|כלאיים|יובל/],
];

/** תגיות נושא (עד 3) — נגזרות ממילות מפתח בנושא, בשאלה ובנפקא מינה, ומהספר */
export function disputeTags(d: Pick<DisputeDTO, "topic" | "question" | "nafkaMina" | "bookHe">): string[] {
  const text = `${d.topic} ${d.question} ${d.nafkaMina} ${d.bookHe}`;
  const tags = TAG_RULES.filter(([, re]) => re.test(text)).map(([t]) => t);
  return tags.slice(0, 3);
}

/** כל התגיות הקיימות, עם ספירה */
export function tagCounts(all: DisputeDTO[]): { tag: string; count: number }[] {
  const m = new Map<string, number>();
  for (const d of all) for (const t of disputeTags(d)) m.set(t, (m.get(t) ?? 0) + 1);
  return [...m].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "he"));
}

/** "מי הולך בשיטת מי": שרשראות הסכמה — מפרשים שחוברים זה לזה כשהם באותה שיטה לפחות פעמיים (ויותר מפעמים שהם חלוקים) */
export function agreementChains(pairs: PairStat[]): { members: { slug: string; nameHe: string }[]; links: number }[] {
  const parent = new Map<string, string>();
  const names = new Map<string, string>();
  const find = (x: string): string => {
    let r = x;
    while (parent.get(r) !== r) r = parent.get(r)!;
    parent.set(x, r);
    return r;
  };
  let used = 0;
  for (const p of pairs) {
    const agree = p.together - p.disagree;
    if (agree < 2 || agree <= p.disagree) continue;
    used++;
    names.set(p.a, p.aHe);
    names.set(p.b, p.bHe);
    for (const x of [p.a, p.b]) if (!parent.has(x)) parent.set(x, x);
    parent.set(find(p.a), find(p.b));
  }
  if (!used) return [];
  const groups = new Map<string, string[]>();
  for (const slug of parent.keys()) groups.set(find(slug), [...(groups.get(find(slug)) ?? []), slug]);
  return [...groups.values()]
    .filter((g) => g.length >= 2)
    .map((g) => ({
      members: g.map((slug) => ({ slug, nameHe: names.get(slug) ?? slug })).sort((a, b) => a.nameHe.localeCompare(b.nameHe, "he")),
      links: pairs.filter((p) => g.includes(p.a) && g.includes(p.b) && p.together - p.disagree >= 2 && p.together - p.disagree > p.disagree).length,
    }))
    .sort((a, b) => b.members.length - a.members.length || b.links - a.links);
}

export interface NetworkNode {
  slug: string;
  nameHe: string;
  disputes: number;
  x: number;
  y: number;
}
export interface NetworkEdge {
  a: string;
  b: string;
  disagree: number;
  agree: number;
}

/** גרף רשת: המפרשים הפעילים ביותר על מעגל; קשת לכל זוג — אדומה למחלוקת, ירוקה להסכמה */
export function networkLayout(all: DisputeDTO[], max = 14, size = 520): { nodes: NetworkNode[]; edges: NetworkEdge[] } {
  const top = commentatorStats(all).slice(0, max);
  const r = size / 2 - 70;
  const c = size / 2;
  const nodes = top.map((s, i) => {
    const ang = (-Math.PI / 2) + (2 * Math.PI * i) / Math.max(1, top.length);
    return { slug: s.slug, nameHe: s.nameHe, disputes: s.disputes, x: Math.round(c + r * Math.cos(ang)), y: Math.round(c + r * Math.sin(ang)) };
  });
  const set = new Set(nodes.map((n) => n.slug));
  const edges = pairStats(all)
    .filter((p) => set.has(p.a) && set.has(p.b))
    .map((p) => ({ a: p.a, b: p.b, disagree: p.disagree, agree: p.together - p.disagree }))
    .filter((e) => e.disagree + e.agree > 0);
  return { nodes, edges };
}

/** מפתח שבוע (שנה-שבוע ISO) */
export function weekKey(d = new Date()): string {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear();
  const week = Math.ceil(((t.getTime() - Date.UTC(y, 0, 1)) / 86_400_000 + 1) / 7);
  return `${y}-W${String(week).padStart(2, "0")}`;
}

/** מחלוקת השבוע: בחירה יציבה לכל השבוע (לפי מפתח השבוע) */
export function disputeOfWeek<T extends { id: string }>(all: T[], d = new Date()): T | null {
  if (!all.length) return null;
  let h = 0;
  for (const ch of weekKey(d)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return all[h % all.length];
}

/** קישורים למקורות הפסק שמוזכרים בטקסט "להלכה": שולחן ערוך (חלק + סימן) ורמב״ם (הלכות + פרק); רק מראי מקום שזוהו בספרייה */
export function halakhaSourceLinks(text: string | null | undefined): { label: string; href: string }[] {
  if (!text) return [];
  const out: { label: string; href: string }[] = [];
  const seen = new Set<string>();
  const add = (query: string, label: string) => {
    const r = parseHebrewRef(query);
    if (!r?.book || seen.has(r.urlRef)) return;
    seen.add(r.urlRef);
    out.push({ label: label.trim(), href: studyHref(r.urlRef) });
  };
  const sa = /(?:שולחן ערוך|שו[״"']ע)\s+(אורח חיים|יורה דעה|אבן העזר|חושן משפט)(?:\s+(?:סימן\s+)?([א-ת"״׳']{1,5}))?/g;
  for (const m of text.matchAll(sa)) add(`שולחן ערוך ${m[1]}${m[2] ? ` ${m[2]}` : ""}`, m[0]);
  const rm = /(?:רמב[״"']ם|משנה תורה)\s+הלכות\s+([א-ת ]{2,24}?)(?:\s+(?:פרק\s+)?([א-ת"״׳']{1,4}))?(?=[\s,.;:)]|$)/g;
  for (const m of text.matchAll(rm)) {
    add(`הלכות ${m[1].trim()}${m[2] ? ` ${m[2]}` : ""}`, m[0]);
  }
  return out.slice(0, 6);
}

/** מקורות הפסק של מחלוקת: מה שמוזכר בטקסט "להלכה", ואחריו המקורות הקבועים שלה */
export function disputeHalakhaLinks(d: { topic: string; halakha: string | null }): { label: string; href: string }[] {
  const out = halakhaSourceLinks(d.halakha);
  for (const r of guideFor(d.topic)?.sources ?? []) {
    const href = studyHref(r);
    if (!out.some((x) => x.href === href)) out.push({ label: heRefFromUrl(r), href });
  }
  return out;
}
