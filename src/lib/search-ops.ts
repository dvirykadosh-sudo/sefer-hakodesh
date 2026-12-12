// אופרטורים בחיפוש (12ז): מפרש:, תקופה:, שורש:, תווים כלליים (*, ?), קרבה ("א ב"~5),
// כתיב מלא/חסר וניקוד מדויק. כל הניתוח טהור (נבדק ב-selftest); הסינון רץ על תוצאות Sefaria בשרת.

import { canonicalCommentator, knownCommentators, normalizeHeName, type Era } from "./commentators";

export interface SearchOps {
  /** הטקסט שנשלח ל-Sefaria (בלי האופרטורים) */
  text: string;
  /** קרבה מרבית בין המילים (slop), אם ביקשו "…"~N */
  slop?: number;
  /** תבניות לתווים כלליים — מסננות את הקטע שחוזר */
  wildcards: RegExp[];
  commentator?: { en: string; he: string };
  era?: Era;
  /** חיפוש לפי שורש: אותיות שימוש מוסרות מראש המילה */
  root: boolean;
}

const LETTER = "[\\u05D0-\\u05EA\\u0591-\\u05C7]";
const MARKS = /[֑-ׇ]/g;
const FINALS: Record<string, string> = { ך: "כ", ם: "מ", ן: "נ", ף: "פ", ץ: "צ" };

/** מילה בלי ניקוד, בלי גרשיים ובלי אותיות סופיות — להשוואה סלחנית */
export function plainWord(w: string): string {
  return w.replace(MARKS, "").replace(/["'״׳]/g, "").replace(/[ךםןףץ]/g, (c) => FINALS[c]);
}

const ERA_WORDS: Record<string, Era> = { ראשונים: "RISHONIM", אחרונים: "ACHARONIM", תרגומים: "TARGUM", גאונים: "GEONIM", תנאים: "TANNAIM_AMORAIM", אמוראים: "TANNAIM_AMORAIM" };

/** אותיות שימוש בראש מילה (ו, ה, ב, כ, ל, מ, ש, ד) — מוסרות עד שנשארות לפחות 3 אותיות */
export function stripPrefixLetters(word: string): string {
  let w = plainWord(word);
  for (let i = 0; i < 3; i++) {
    if (w.length > 3 && "והבכלמשד".includes(w[0])) w = w.slice(1);
    else break;
  }
  return w;
}

/** חיפוש שורש: המילה כפי שהיא, ובלי אות שימוש אחת, ובלי שתיים (למשל והברכות → הברכות → ברכות) */
export function prefixVariants(query: string): string[] {
  const words = query.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const li = words.reduce((best, w, i) => (plainWord(w).length > plainWord(words[best]).length ? i : best), 0);
  const out = [words.join(" ")];
  let w = words[li];
  for (let i = 0; i < 2; i++) {
    const plain = w.replace(MARKS, "");
    if (plain.length > 3 && "והבכלמשד".includes(plain[0])) {
      w = plain.slice(1);
      out.push(words.map((x, j) => (j === li ? w : x)).join(" "));
    } else break;
  }
  return out;
}

function findCommentator(name: string): { en: string; he: string } | undefined {
  const n = plainWord(normalizeHeName(name));
  const all = knownCommentators();
  return all.find((c) => plainWord(c.he) === n) ?? all.find((c) => c.en.toLowerCase().replace(/\s+/g, "") === n.toLowerCase().replace(/\s+/g, "")) ?? all.find((c) => plainWord(c.he).startsWith(n) && n.length >= 3);
}

/** תבנית regex לביטוי עם * (כל רצף אותיות) ו-? (אות אחת) */
export function wildcardRegex(token: string): RegExp {
  const src = [...plainWord(token.replace(/[*?]/g, (c) => (c === "*" ? "\u0001" : "\u0002")))]
    .map((ch) => (ch === "\u0001" ? `${LETTER}*` : ch === "\u0002" ? LETTER : ch.replace(/[.+^${}()|[\]\\]/g, "\\$&")))
    .join("");
  return new RegExp(`^${src}$`);
}

export function parseSearchOps(input: string): SearchOps {
  let q = input.trim();
  const ops: SearchOps = { text: "", wildcards: [], root: false };
  // מפרש:רש״י  /  תקופה:ראשונים
  q = q.replace(/(?:^|\s)מפרש:(\S+)/u, (_m, name: string) => {
    ops.commentator = findCommentator(name);
    return " ";
  });
  q = q.replace(/(?:^|\s)תקופה:(\S+)/u, (_m, name: string) => {
    ops.era = ERA_WORDS[plainWord(name)] ?? ERA_WORDS[name];
    return " ";
  });
  if (/(?:^|\s)שורש:/u.test(q)) {
    ops.root = true;
    q = q.replace(/(?:^|\s)שורש:/u, " ");
  }
  // "מילה א מילה ב"~5  (קרבה)
  q = q.replace(/"([^"]+)"\s*~\s*(\d{1,2})/u, (_m, phrase: string, n: string) => {
    ops.slop = Math.max(1, Math.min(50, Number(n)));
    return ` ${phrase} `;
  });
  const words: string[] = [];
  for (const raw of q.split(/\s+/).filter(Boolean)) {
    if (/[*?]/.test(raw)) {
      const stem = raw.slice(0, raw.search(/[*?]/));
      ops.wildcards.push(wildcardRegex(raw));
      if (plainWord(stem).length >= 2) words.push(stem);
    } else words.push(raw);
  }
  ops.text = words.join(" ").trim();
  return ops;
}

/** האם הקטע (HTML) מכיל מילה שמתאימה לכל תבנית כללית */
export function snippetHasWildcards(snippetHtml: string, patterns: RegExp[]): boolean {
  if (!patterns.length) return true;
  const words = snippetHtml.replace(/<[^>]*>/g, " ").split(/[\s,.;:!?()\-–—־]+/).map(plainWord).filter(Boolean);
  return patterns.every((re) => words.some((w) => re.test(w)));
}

/** האם הקטע מכיל את כל מילות החיפוש כפי שנכתבו, כולל הניקוד (לחיפוש "ניקוד מדויק") */
export function hasExactNikud(snippetHtml: string, query: string): boolean {
  const strip = (s: string) => s.replace(/<[^>]*>/g, "").replace(/[֑-ֽ֯]/g, "");
  const text = strip(snippetHtml);
  const words = strip(query).split(/\s+/).filter(Boolean);
  return words.every((w) => text.includes(w));
}

export const hasNikud = (s: string): boolean => /[ְ-ּׁׂ]/.test(s);

/** וריאנטים של כתיב מלא/חסר (עד cap בסך הכול, כולל המקור) — היוריסטיקה: הסרה והכפלה של ו/י פנימיות */
export function spellingVariants(query: string, cap = 4): string[] {
  const words = query.trim().split(/\s+/).filter(Boolean);
  const out = [words.join(" ")];
  const add = (v: string) => {
    if (out.length < cap && !out.includes(v)) out.push(v);
  };
  const order = words.map((w, i) => i).sort((a, b) => words[b].length - words[a].length);
  for (const i of order) {
    const w = words[i];
    const chars = [...w];
    const internal = chars.map((c, k) => ({ c, k })).filter(({ c, k }) => (c === "ו" || c === "י") && k > 0 && k < chars.length - 1);
    const mk = (nw: string) => add(words.map((x, j) => (j === i ? nw : x)).join(" "));
    for (const { c, k } of internal) {
      mk(chars.filter((_, j) => j !== k).join("")); // חסר
      mk([...chars.slice(0, k + 1), c, ...chars.slice(k + 1)].join("")); // מלא (הכפלה)
    }
    if (!internal.length && chars.length >= 3) {
      mk([...chars.slice(0, 2), "ו", ...chars.slice(2)].join(""));
      mk([...chars.slice(0, -1), "י", ...chars.slice(-1)].join(""));
    }
  }
  return out;
}

/** הדגשה בקטע שחזר בלי הדגשה מ-Sefaria: מילים שמתאימות (בלי ניקוד/סופיות) למילות החיפוש נעטפות ב-<b> */
export function highlightTerms(snippetHtml: string, query: string): string {
  if (/<b>/.test(snippetHtml)) return snippetHtml;
  const terms = new Set(query.split(/\s+/).map((t) => plainWord(t)).filter((t) => t.length >= 2));
  if (!terms.size) return snippetHtml;
  return snippetHtml.replace(/(<[^>]*>)|([א-ת][א-ת֑-ׇ]*)/g, (m, tag: string | undefined, word: string | undefined) => {
    if (tag || !word) return m;
    const p = plainWord(word);
    for (const t of terms) if (p === t || (t.length >= 3 && stripPrefixLetters(p) === stripPrefixLetters(t))) return `<b>${word}</b>`;
    return m;
  });
}

/** התאמה יחסית (0–1) של תוצאה לפי ציון מנוע החיפוש */
export function relativeScores(scores: (number | undefined)[]): (number | undefined)[] {
  const max = Math.max(0, ...scores.map((s) => s ?? 0));
  return scores.map((s) => (s && max > 0 ? Math.round((s / max) * 100) / 100 : undefined));
}

/** תיאור קצר של האופרטורים שזוהו (לשורת "הבנו:") */
export function describeOps(o: SearchOps, flags: { spell?: boolean; nikud?: boolean } = {}): string[] {
  const d: string[] = [];
  if (o.commentator) d.push(`רק פירוש ${o.commentator.he}`);
  if (o.era) d.push(`תקופה: ${o.era === "RISHONIM" ? "ראשונים" : o.era === "ACHARONIM" ? "אחרונים" : o.era === "TARGUM" ? "תרגומים" : o.era === "GEONIM" ? "גאונים" : "תנאים ואמוראים"}`);
  if (o.root) d.push("לפי שורש (בלי אותיות שימוש)");
  if (o.slop) d.push(`המילים במרחק עד ${o.slop} זו מזו`);
  if (o.wildcards.length) d.push("תווים כלליים");
  if (flags.spell) d.push("כתיב מלא וחסר");
  if (flags.nikud) d.push("ניקוד מדויק");
  return d;
}

/** שם המפרש (באנגלית) של תוצאת פירוש: "Rashi on Genesis 1:3:1" */
export function commentatorOfRef(ref: string): string | undefined {
  const i = ref.indexOf(" on ");
  return i > 0 ? canonicalCommentator(ref.slice(0, i)) : undefined;
}
