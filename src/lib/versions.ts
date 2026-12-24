// השוואת נוסחים/מהדורות של אותו טקסט (למשל משנה כתב יד קאופמן מול דפוס וילנא).
// הלוגיקה הטהורה (ניקוי, השוואת מילים) כאן — משמשת את הדף ואת הבדיקות; הבאת הנתונים ב-versions-server.ts.

import { normalizeHebrew, stripHtml } from "./text-utils";

export interface VersionInfo {
  /** השם הקנוני ב-Sefaria (משמש לבקשה) */
  title: string;
  /** שם עברי לתצוגה (אם יש) */
  heTitle: string;
  license: string;
  source: string;
}

export interface VersionSegment {
  /** מספר הקטע ברצף (כמו במסך הלימוד) */
  n: number;
  /** מפתח מיקום ("3" / "2:5") — לפיו מיושרים הנוסחים */
  key: string;
  label: string;
  html: string;
}

/** רמת ההשוואה */
export type DiffMode = "exact" | "letters" | "loose" | "major";

export const DIFF_MODES: { id: DiffMode; label: string; hint: string }[] = [
  { id: "letters", label: "אותיות", hint: "מתעלם מניקוד, טעמים, פיסוק ואותיות סופיות" },
  { id: "loose", label: "גם כתיב מלא/חסר", hint: "כמו 'אותיות', ובנוסף מתעלם מ-ו׳ ו-י׳ באמצע מילה (מאימתי = מאמתי)" },
  { id: "major", label: "הבדלים משמעותיים", hint: "רק הבדלי מילים: מתעלם גם מ-ו׳ החיבור, מסיומות מתחלפות (ם/ן, ה/א) ומקיצורים כמו ר׳ = רבי" },
  { id: "exact", label: "מדויק", hint: "כל תו — כולל ניקוד, טעמים ופיסוק" },
];

/**
 * מסיר תוספות עריכה שאינן חלק מהנוסח: הערות שוליים, סימוני עמוד ריקים, ומראי מקום בסוגריים
 * קטנים שמהדורות מסוימות (תורת אמת) מוסיפות.
 */
export function cleanVersionHtml(html: string): string {
  return html
    .replace(/<sup[^>]*class="footnote-marker"[^>]*>[\s\S]*?<\/sup>/gi, "")
    .replace(/<i[^>]*class="footnote"[^>]*>[\s\S]*?<\/i>/gi, "")
    .replace(/<small>\s*\([^)]*\)\s*<\/small>/gi, "")
    // מספור פנימי (קאופמן: <small>א</small> לפני כל משנה)
    .replace(/<small>\s*[א-ת\d]{1,3}\s*<\/small>/gi, "")
    .replace(/&(?:thinsp|ensp|emsp|nbsp|#8201|#160);/gi, " ");
}

function tokenize(html: string): string[] {
  return stripHtml(cleanVersionHtml(html))
    .replace(/־/g, "־ ") // מקף עליון מפריד מילים
    .replace(/\s*׀\s*/g, " ׀ ") // פסק — מילה נפרדת (בהשוואה לפי אותיות: נעלם)
    .split(/\s+/)
    .filter(Boolean);
}

/** צורת ההשוואה של מילה בכל רמה ("" = מתעלמים ממנה, למשל סימן פרשה {פ}) */
export function compareKey(word: string, mode: DiffMode): string {
  if (mode === "exact") return word;
  // סימני פרשה פתוחה/סתומה: {פ} {ס} — עיצוב, לא נוסח
  if (/^[{(\[][פס][})\]]$/.test(word.replace(/[\u0591-\u05C7]/g, ""))) return "";
  const n = normalizeHebrew(word).replace(/\s+/g, "");
  if (mode === "letters") return n;
  const loose = (s: string) => (s.length > 1 ? s[0] + s.slice(1).replace(/[וי]/g, "") : s);
  if (mode === "loose") return loose(n);
  if (n === "רבי" || n === "ר") return "ר";
  const base = n.length > 3 && n[0] === "ו" ? n.slice(1) : n;
  return loose(base).replace(/[אה]$/, "ה").replace(/[מנםן]$/, "נ");
}

/** `text` — כפי שבנוסח א׳ (או ב׳ ב-ins); `textB` — המילים המשותפות כפי שהן בנוסח ב׳ (לתצוגה "זה מול זה") */
export type DiffPart = { op: "same" | "del" | "ins"; text: string; textB?: string };

export interface SegmentDiff {
  parts: DiffPart[];
  /** 0..1 — אחוז המילים המשותפות */
  similarity: number;
  changed: boolean;
}

const MAX_CELLS = 6_000_000;

/**
 * השוואת מילים (LCS). המילים המוצגות הן המקוריות (עם ניקוד) — `same`/`del` מנוסח א׳, `ins` מנוסח ב׳.
 * מילים שהמפתח שלהן ריק (סימני פרשה וכד׳ ברמות שאינן "מדויק") מוצגות אך אינן משפיעות.
 */
export function diffWords(aHtml: string, bHtml: string, mode: DiffMode): SegmentDiff {
  const aw = tokenize(aHtml);
  const bw = tokenize(bHtml);
  const a = aw.map((w) => compareKey(w, mode));
  const b = bw.map((w) => compareKey(w, mode));
  // מתעלמים ממילים "ריקות" בהשוואה עצמה
  const ai = a.map((k, i) => (k ? i : -1)).filter((i) => i >= 0);
  const bi = b.map((k, i) => (k ? i : -1)).filter((i) => i >= 0);
  const n = ai.length;
  const m = bi.length;

  let pairs: [number, number][] = [];
  if (n && m && (n + 1) * (m + 1) <= MAX_CELLS) {
    const W = m + 1;
    const dp = new Uint32Array((n + 1) * W);
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i * W + j] = a[ai[i]] === b[bi[j]] ? dp[(i + 1) * W + j + 1] + 1 : Math.max(dp[(i + 1) * W + j], dp[i * W + j + 1]);
      }
    }
    let i = 0;
    let j = 0;
    while (i < n && j < m) {
      if (a[ai[i]] === b[bi[j]]) {
        pairs.push([ai[i], bi[j]]);
        i++;
        j++;
      } else if (dp[(i + 1) * W + j] >= dp[i * W + j + 1]) i++;
      else j++;
    }
  } else if (n && m && a.filter(Boolean).join(" ") === b.filter(Boolean).join(" ")) {
    pairs = ai.map((x, k) => [x, bi[k]]);
  }

  const parts: DiffPart[] = [];
  const join = (x: string | undefined, y: string | undefined) => [x, y].filter(Boolean).join(" ");
  const push = (op: DiffPart["op"], text: string, textB?: string) => {
    const last = parts[parts.length - 1];
    if (last && last.op === op) {
      last.text = join(last.text, text);
      if (op === "same") last.textB = join(last.textB, textB);
    } else parts.push(op === "same" ? { op, text, textB: textB ?? "" } : { op, text });
  };
  let pa = 0;
  let pb = 0;
  for (const [x, y] of [...pairs, [aw.length, bw.length] as [number, number]]) {
    // מילים "ריקות" (שלא נספרות, כמו {פ}) מוצגות כרגילות — כל אחת בצד שלה — כדי לא ליצור רעש
    for (const w of aw.slice(pa, x)) compareKey(w, mode) ? push("del", w) : push("same", w, "");
    for (const w of bw.slice(pb, y)) compareKey(w, mode) ? push("ins", w) : push("same", "", w);
    if (x < aw.length) push("same", aw[x], bw[y]);
    pa = x + 1;
    pb = y + 1;
  }
  const same = pairs.length;
  const similarity = n + m === 0 ? 1 : (2 * same) / (n + m);
  return { parts, similarity, changed: same !== n || same !== m };
}

/** האם רישיון המהדורה מאפשר להציג אותה (מהדורות בזכויות יוצרים — לא מוצגות) */
export function isOpenLicense(license: string | undefined): boolean {
  return !/copyright/i.test(license ?? "");
}

/**
 * דוח הבדלים כטקסט (Markdown): לכל קטע שהשתנה — [-מחוק-] ו-{+נוסף+} בתוך ההקשר, וקטעים שחסרים באחד הנוסחים.
 * קטעים זהים לא נכללים.
 */
export function diffReport(
  title: string,
  nameA: string,
  nameB: string,
  rows: { label: string; diff: SegmentDiff | null; inA: boolean; inB: boolean }[],
): string {
  const out = [`# השוואת נוסחים: ${title}`, "", `נוסח א׳: ${nameA}`, `נוסח ב׳: ${nameB}`, "", "מקרא: [-רק בנוסח א׳-] {+רק בנוסח ב׳+}", ""];
  let n = 0;
  for (const r of rows) {
    if (!r.diff) {
      out.push(`## קטע ${r.label}`, r.inA ? "(חסר בנוסח ב׳)" : "(חסר בנוסח א׳)", "");
      n++;
      continue;
    }
    if (!r.diff.changed) continue;
    n++;
    const text = r.diff.parts.map((p) => (p.op === "same" ? p.text : p.op === "del" ? `[-${p.text}-]` : `{+${p.text}+}`)).join(" ");
    out.push(`## קטע ${r.label} (${Math.round(r.diff.similarity * 100)}% דומה)`, text, "");
  }
  if (!n) out.push("אין הבדלים בין הנוסחים ברמת ההשוואה שנבחרה.");
  return out.join("\n");
}
