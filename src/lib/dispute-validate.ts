// אימות מחלוקת מול Sefaria החי: עיגון לקטע, מראי מקום של המפרשים, ושיוך כל מקור למפרש הנכון.
// משמש את עורך המחלוקות, את הצעות הקהילה ואת scripts/verify-seed.ts — אותה בדיקה בכל מקום.

import { bulkText, getStudyText, type StudyText } from "./sefaria";
import { normalizeHebrew } from "./text-utils";
import { normalizeForMatch } from "./disputes";
import { validateDispute } from "../data/import";
import type { SeedDispute } from "../data/disputes-seed";

export type CheckLevel = "ok" | "info" | "warn" | "error";
export interface Check {
  level: CheckLevel;
  message: string;
}
export interface ValidationResult {
  ok: boolean;
  /** הקטע אחרי עיגון מחדש (אם anchorText נמצא בקטע אחר) */
  segment: number;
  checks: Check[];
  externalVerified: number;
}

/** קטע עם טקסט המקור (לתצוגה מקדימה בעורך) */
export interface SegmentPreview {
  n: number;
  html: string;
}

export async function validateDisputeLive(d: SeedDispute, preloaded?: StudyText): Promise<ValidationResult> {
  const checks: Check[] = validateDispute(d).map((message) => ({ level: "error" as const, message }));
  if (checks.length) return { ok: false, segment: d.segment, checks, externalVerified: 0 };

  const cited = [...new Set(d.positions.flatMap((p) => p.holders.map((h) => h.slug)))];
  const text = preloaded ?? (await getStudyText(d.ref, { alsoLoad: cited }));
  let seg = d.segment;
  let externalVerified = 0;

  if (!text.segments.length) {
    checks.push({ level: "error", message: `אין טקסט עבור ${d.ref} ב-Sefaria` });
    return { ok: false, segment: seg, checks, externalVerified };
  }
  if (!text.segments.some((s) => s.n === d.segment)) checks.push({ level: "error", message: `קטע ${d.segment} מחוץ לטווח (1–${text.segments.length})` });

  if (d.anchorText?.trim()) {
    const a = normalizeForMatch(d.anchorText);
    const hits = text.segments.filter((s) => normalizeForMatch(s.html).includes(a)).map((s) => s.n);
    if (!hits.length) checks.push({ level: "error", message: `טקסט העיגון "${d.anchorText}" לא נמצא באף קטע` });
    else if (!hits.includes(d.segment)) {
      seg = hits[0];
      checks.push({ level: "warn", message: `טקסט העיגון נמצא בקטע ${hits.join(", ")} ולא בקטע ${d.segment} — המחלוקת תוצג בקטע ${seg}` });
    } else checks.push({ level: "ok", message: `העיגון נמצא בקטע ${d.segment}` });
  } else checks.push({ level: "info", message: "אין טקסט עיגון — מומלץ להוסיף כמה מילים מהקטע, כדי שהמחלוקת תישאר במקומה גם אם החלוקה ב-Sefaria תשתנה" });

  for (const p of d.positions)
    for (const h of p.holders) {
      const who = h.slug;
      if (h.sourceRef?.trim()) {
        const ref = h.sourceRef.trim();
        if (text.segments.some((s) => s.ref === ref)) {
          checks.push({ level: "ok", message: `${who}: ${ref} — מתוך המקור עצמו` });
          continue;
        }
        const where = Object.entries(text.commentary).find(([, gs]) => gs.some((g) => g.comments.some((c) => c.sourceRef === ref)));
        if (where) {
          const g = where[1].find((g) => g.comments.some((c) => c.sourceRef === ref))!;
          if (g.en !== who) checks.push({ level: "error", message: `${who}: המקור ${ref} שייך בפועל ל-${g.en}` });
          else if (Number(where[0]) !== seg) checks.push({ level: "info", message: `${who}: ${ref} מפרש את קטע ${where[0]} (השוואה למקום אחר בדף)` });
          else checks.push({ level: "ok", message: `${who}: ${ref} ✓` });
          continue;
        }
        const { texts, failed } = await bulkText([ref]);
        if (failed.length) checks.push({ level: "warn", message: `${who}: לא ניתן היה לבדוק את ${ref} (Sefaria עמוסה) — נסו שוב` });
        else if (!texts[ref]?.trim()) checks.push({ level: "error", message: `${who}: מראה המקום "${ref}" לא קיים ב-Sefaria או שאין לו נוסח עברי` });
        else {
          externalVerified++;
          checks.push({ level: "ok", message: `${who}: ${ref} — מקור חיצוני, קיים ב-Sefaria` });
        }
      } else if ((text.commentary[seg] ?? []).some((g) => g.en === who) || (text.pending[seg] ?? []).some((g) => g.en === who)) {
        checks.push({ level: "info", message: `${who}: אין מראה מקום מדויק — יוצג הפירוש שלו על הקטע${h.dibur ? ` (ד״ה ${h.dibur})` : ""}` });
      } else {
        checks.push({ level: "warn", message: `${who}: אין מראה מקום ואין פירוש שלו בקטע ${seg} — הציטוט המלא לא יוצג` });
      }
    }

  checks.push(...(await checkQuotes(d)));
  return { ok: !checks.some((c) => c.level === "error"), segment: seg, checks, externalVerified };
}

// ---------------------------------------------------------------------------
// ציטוטים מילה במילה
// ---------------------------------------------------------------------------

/** הקטעים שבתוך מירכאות בציטוט, מפוצלים לפי "..." (רק קטעים של 2 מילים ומעלה נבדקים) */
export function quoteFragments(quote: string): string[] {
  return [...quote.matchAll(/"([^"]+)"/g)]
    .flatMap((m) => m[1].split(/\.\.\.|…/))
    .map((f) => f.trim())
    .filter((f) => normalizeHebrew(f).split(" ").filter(Boolean).length >= 2);
}

/** השוואה לפי אותיות בלבד: בלי ניקוד, פיסוק ורווחים (כך שגם ל"אלהים" = לאלהים) */
const letters = (s: string) => normalizeHebrew(s).replace(/ /g, "");

/** הפירוש הבא באותו מקום ("Rashi on Genesis 1:26:1" → "...:2") — ציטוט שנמשך לדיבור הסמוך */
export function nextSibling(ref: string): string | null {
  const m = ref.match(/^(.*:)(\d+)$/);
  return m ? `${m[1]}${Number(m[2]) + 1}` : null;
}

/**
 * כל מה שמופיע בתוך מירכאות בציטוט חייב להופיע במקור (sourceRef) או בפירוש הסמוך אחריו, אות באות
 * (בלי ניקוד ופיסוק). שאר הציטוט — תיאור עריכתי ואינו נבדק.
 */
export async function checkQuotes(d: SeedDispute): Promise<Check[]> {
  const items = d.positions.flatMap((p) => p.holders).filter((h) => h.sourceRef?.trim() && h.quote?.trim() && quoteFragments(h.quote!).length);
  if (!items.length) return [];
  const refs = new Set<string>();
  for (const h of items) {
    refs.add(h.sourceRef!.trim());
    const n = nextSibling(h.sourceRef!.trim());
    if (n) refs.add(n);
  }
  const { texts, failed } = await bulkText([...refs]);
  const out: Check[] = [];
  for (const h of items) {
    const ref = h.sourceRef!.trim();
    if (failed.includes(ref)) {
      out.push({ level: "warn", message: `${h.slug}: לא ניתן היה לבדוק את הציטוט מול ${ref} (Sefaria עמוסה)` });
      continue;
    }
    const own = letters(texts[ref] ?? "");
    const next = nextSibling(ref);
    const both = own + letters(next ? (texts[next] ?? "") : "");
    const missing: string[] = [];
    let usedNext = false;
    for (const f of quoteFragments(h.quote!)) {
      const l = letters(f);
      if (own.includes(l)) continue;
      if (both.includes(l)) usedNext = true;
      else missing.push(f);
    }
    if (missing.length) out.push({ level: "error", message: `${h.slug}: הציטוט "${missing[0].slice(0, 60)}" לא נמצא מילה במילה ב-${ref}` });
    else out.push({ level: "ok", message: `${h.slug}: הציטוט תואם את ${ref}${usedNext ? ` (חלקו מהדיבור הסמוך, ${next})` : ""} מילה במילה` });
  }
  return out;
}
