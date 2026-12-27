import "server-only";
import fs from "node:fs";
import path from "node:path";
import { getBook, getIndex, hebNum, stripNikud, torahChapter, type Block } from "./sifrei";
import { parseHebrewRef, parseUrlRef, studyHref } from "./refs";

const DIR = path.join(process.cwd(), "content", "library");
const cache = new Map<string, unknown>();
function load<T>(name: string, empty: T): T {
  if (!cache.has(name)) {
    try {
      cache.set(name, JSON.parse(fs.readFileSync(path.join(DIR, `${name}.json`), "utf8")));
    } catch {
      cache.set(name, empty);
    }
  }
  return cache.get(name) as T;
}

export interface Essay {
  /** קוד ספר */ c: string;
  /** יחידה */ u: string;
  /** פרק */ h: number;
  /** מספר הבלוק ביחידה */ i: number;
  t: string;
  /** המסר */ m: string;
  w: number;
  /** נושא */ th: string;
}
export const getEssays = () => load<{ themes: Record<string, string>; essays: Essay[] }>("essays", { themes: {}, essays: [] });
export const getMefarshim = () => load<Record<string, [string, string, number][]>>("mefarshim", {});
const verseIndex = () => load<Record<string, Record<string, string[]>>>("verse-index", {});
export const getVerseMap = (code: string) => load<Record<string, string>>(`verses/${code}`, {});

const bookByCode = () => {
  const k = "__codes";
  if (!cache.has(k)) cache.set(k, new Map((getIndex()?.sections ?? []).flatMap((s) => s.books).map((b) => [b.code, b])));
  return cache.get(k) as Map<string, { code: string; he: string; en: string; cover: string | null; parashot?: { id: string; he: string }[] }>;
};
export const codeOfEn = (en: string) => [...bookByCode().values()].find((b) => b.en === en)?.code ?? null;
export const bookMeta = (code: string) => bookByCode().get(code);

export function unitTitle(code: string, unit: string): string {
  const b = bookMeta(code);
  const p = b?.parashot?.find((x) => x.id === unit);
  return p ? `פרשת ${p.he}` : `פרק ${hebNum(Number(unit))}`;
}

/** "gn.1.3" → כתובת לימוד ותווית קצרה */
export function verseLink(ref: string): { href: string; label: string } | null {
  const [c, ch, v] = ref.split(".");
  const b = bookMeta(c);
  if (!b) return null;
  return { href: studyHref(`${b.en}.${ch}.${parseInt(v)}`), label: `${b.he} ${hebNum(Number(ch))}, ${v.split("-").map((n) => hebNum(Number(n))).join("–")}` };
}

/** מאמרים (בכל הספרים) שמצטטים פסוק */
export function essaysOnVerse(code: string, ch: number, verse: number): Essay[] {
  const refs = verseIndex()[`${code}.${ch}`]?.[verse] ?? [];
  const all = essayByKey();
  return refs.map((r) => all.get(r)).filter((e): e is Essay => !!e);
}
export const versesQuoted = (code: string, ch: number): Record<string, number> => Object.fromEntries(Object.entries(verseIndex()[`${code}.${ch}`] ?? {}).map(([v, l]) => [v, l.length]));
function essayByKey(): Map<string, Essay> {
  const k = "__ek";
  if (!cache.has(k)) cache.set(k, new Map(getEssays().essays.map((e) => [`${e.c}/${e.u}/${e.i}`, e])));
  return cache.get(k) as Map<string, Essay>;
}
export const essayHref = (e: Pick<Essay, "c" | "u" | "i">) => `/sifrei/${e.c}/${e.u}#b${e.i}`;
export function unitEssays(code: string, unit: string): Essay[] {
  const mine = getEssays().essays.filter((e) => e.c === code), b = /^\d+$/.test(unit) ? getBook(code) : null;
  if (!b?.parashot.length) return mine.filter((e) => e.u === unit);
  // פרק בתורה: המאמרים שמורים לפי פרשה, ולכן מספר הבלוק מחושב מחדש לפי מקומו בפרק
  let start = 0;
  return torahChapter(b, Number(unit)).flatMap(({ p, it, base }) => {
    const at = start, n = it.blocks.length;
    start += n;
    return mine.filter((e) => e.u === p.id && e.i >= base && e.i < base + n).map((e) => ({ ...e, u: unit, i: e.i - base + at }));
  });
}

/** היחידה בספרי הקודש שמכסה פרק (בתורה: הפרשה שהפרק מתחיל בה או נמצא בה) */
export function unitForChapter(code: string, ch: number): string | null {
  const b = getBook(code);
  if (!b) return null;
  if (b.parashot.length) return b.parashot.find((p) => p.items.some((i) => i.ch === ch))?.id ?? null;
  return b.chapters.some((c) => c.ch === ch) ? String(ch) : null;
}

/** מאמרים באותו נושא מיחידות אחרות — פיזור קבוע לפי היחידה, בלי אקראיות */
export function related(code: string, unit: string, n = 4): Essay[] {
  const mine = unitEssays(code, unit);
  const freq = new Map<string, number>();
  for (const e of mine) if (e.th) freq.set(e.th, (freq.get(e.th) ?? 0) + 1);
  const top = [...freq].sort((a, b) => b[1] - a[1]).slice(0, 2).map((x) => x[0]);
  const seed = [...`${code}${unit}`].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 9973, 7);
  const out: Essay[] = [];
  for (const th of top) {
    const pool = getEssays().essays.filter((e) => e.th === th && e.c !== code && e.m && e.w > 250);
    for (let k = 0; k < n / 2 && pool.length; k++) out.push(pool[(seed * (k + 1) * 17) % pool.length]);
  }
  return [...new Set(out)];
}

// ─── קטעי טקסט: ציטוטי פסוקים ומראי מקום ───
export type Piece = { k: "t" | "q" | "ref"; x: string; href?: string; label?: string };
const MEF_PREFIX = /^(?:וכן\s+|ראה\s+|עיין\s+|ע״פ\s+|על פי\s+)?(?:(?:רש|רד|מלבי|רלב|רמב|רשב)[״"'][קיםגן]|מצודת (?:דוד|ציון)|מצודות|אברבנאל|אבן עזרא|אלשיך|ספורנו)(?:,)?\s+(?:על\s+|ל)?|^על\s+/;
const NUM = "[א-ת]{1,3}(?:[׳'״\"][א-ת]?)?";
const BARE = new RegExp(`^(${NUM})\\s*:\\s*(${NUM})(?:[-–](${NUM}))?$`);
const COMMA = new RegExp(`^(${NUM}),\\s*(${NUM})$`);
const PASUK = new RegExp(`^פסוק(?:ים)?\\s+(${NUM})(?:\\s*[-–]\\s*${NUM})?$`);
const GEM: Record<string, number> = Object.fromEntries([..."אבגדהוזחט"].map((c, i) => [c, i + 1]).concat([..."יכלמנסעפצ"].map((c, i) => [c, (i + 1) * 10]), [["ק", 100], ["ר", 200]]));
const num = (s: string) => [...s.replace(/[^א-ת]/g, "")].reduce((n, c) => n + (GEM[c] ?? 500), 0);

/** מראה מקום בתוך סוגריים → קישור ללימוד. מחזיר null כשאין ודאות */
export function refHref(raw: string, en: string, ch: number): string | null {
  const s = raw.trim().replace(MEF_PREFIX, "").replace(/\s+/g, " ").replace(/(:[^:]+):[^:]+$/, "$1");
  const pk = PASUK.exec(s);
  if (pk) return studyHref(`${en}.${ch}.${num(pk[1])}`);
  const br = BARE.exec(s);
  // "ל״א, ט׳" בלי שם ספר: פרק ופסוק בספר הנוכחי; פסוק א׳–ב׳ נשאר בלי קישור כי אפשר שהוא דף ועמוד
  const cm = br ?? COMMA.exec(s);
  if (cm) {
    const [c, v] = [num(cm[1]), num(cm[2])];
    return v <= 176 && (br || v > 2) && parseUrlRef(`${en}.${c}`) ? studyHref(`${en}.${c}.${v}`) : null;
  }
  if (!/^[א-ת״"' ]+\s+[א-ת]{1,3}[׳'״":,.\s]?/.test(s) || s.length > 42) return null;
  const words = s.split(" ");
  if (words.length < 2) return null;
  // חייב להופיע מספר אחרי שם הספר, כדי שלא לקשר מילים שדומות לשם מסכת
  if (!/\s[א-ת]{0,3}[׳'״"][א-ת]?|\s[א-ת]{1,3}([:,.\s]|$)/.test(s)) return null;
  const r = parseHebrewRef(s.replace(/,/g, " "));
  if (!r || r.rangeEnd) return r ? studyHref(r.urlRef) : null;
  return studyHref(r.urlRef);
}

export function pieces(text: string, verses: Record<string, string>, en: string, ch: number): Piece[] {
  const out: Piece[] = [];
  const re = /«([^»]*)»|״([^״]{6,300})״|\(([^()]{3,90})\)/g;
  let at = 0;
  const push = (x: string) => x && out.push({ k: "t", x });
  for (const m of text.matchAll(re)) {
    push(text.slice(at, m.index));
    at = m.index + m[0].length;
    if (m[3] !== undefined) {
      push("(");
      m[3].split(/(;\s*)/).forEach((part) => {
        const href = /[א-ת]/.test(part) ? refHref(part, en, ch) : null;
        if (href) out.push({ k: "ref", x: part, href });
        else push(part);
      });
      push(")");
      continue;
    }
    const raw = m[1] ?? m[2];
    const v = verses[raw] ? verseLink(verses[raw]) : null;
    if (m[1] !== undefined || v) out.push({ k: "q", x: raw, ...(v ?? {}) });
    else push(m[0]);
  }
  push(text.slice(at));
  return out;
}

/** שאלות שהמאמרים שואלים: כותרות־שאלה ושאלות מן הפתיחה */
export function questionsOf(blocks: Block[]): { x: string; i: number }[] {
  const out: { x: string; i: number }[] = [];
  let open = false;
  blocks.forEach((b, i) => {
    if (b.t === "h2") open = !b.essay && b.x === "פתיחה";
    if (b.t === "h3" && b.x.trim().endsWith("?")) out.push({ x: b.x.trim(), i });
    else if (open && b.t === "p") for (const s of b.x.match(/[^.?!:]{18,170}\?/g) ?? []) out.push({ x: s.trim(), i });
  });
  return out.filter((q, k) => out.findIndex((o) => o.x === q.x) === k).slice(0, 10);
}

/** המפרשים שמובאים ביחידה, מן הנפוץ לנדיר */
export function mefarshimOf(code: string, unit: string): { name: string; n: number }[] {
  return Object.entries(getMefarshim())
    .map(([name, l]) => ({ name, n: l.find((x) => x[0] === code && x[1] === unit)?.[2] ?? 0 }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n);
}

export interface Hit { code: string; unit: string; i: number; book: string; label: string; essay: string; snippet: string; exact: boolean }
/** חיפוש לפי מאמר: כל המילים חייבות להופיע בפסקה; ביטוי שלם קודם */
export function searchEssays(q: string, opts: { code?: string; section?: string; limit?: number } = {}): { hits: Hit[]; total: number; byBook: [string, number][] } {
  const needle = stripNikud(q).trim();
  const ws = needle.split(" ").filter((w) => w.length > 1);
  const hits: Hit[] = [];
  const by = new Map<string, number>();
  let total = 0;
  if (!ws.length) return { hits, total, byBook: [] };
  for (const s of getIndex()?.sections ?? []) {
    if (opts.section && s.id !== opts.section) continue;
    for (const bk of s.books) {
      const b = getBook(bk.code);
      if (!b || (opts.code && opts.code !== bk.code)) continue;
      const units = b.parashot.length ? b.parashot.map((p) => ({ id: p.id, blocks: p.items.flatMap((x) => x.blocks) })) : b.chapters.map((c) => ({ id: String(c.ch), blocks: c.blocks }));
      for (const u of units) {
        let essay = "";
        u.blocks.forEach((bl, i) => {
          if (bl.t === "h2") essay = bl.x;
          const plain = stripNikud(bl.x);
          if (!ws.every((w) => plain.includes(w))) return;
          total++;
          by.set(b.he, (by.get(b.he) ?? 0) + 1);
          const at = plain.indexOf(needle);
          const p = at >= 0 ? at : plain.indexOf(ws[0]);
          if (hits.length < 600) hits.push({ code: b.code, unit: u.id, i, book: b.he, label: unitTitle(b.code, u.id), essay, exact: at >= 0, snippet: (p > 80 ? "…" : "") + plain.slice(Math.max(0, p - 80), p + 190) });
        });
      }
    }
  }
  hits.sort((a, b) => Number(b.exact) - Number(a.exact));
  return { hits: hits.slice(0, opts.limit ?? 80), total, byBook: [...by].sort((a, b) => b[1] - a[1]) };
}
