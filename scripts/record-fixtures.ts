/**
 * הקלטת תשובות אמיתיות מ-Sefaria אל fixtures/http — לבדיקות ולמצב SEFARIA_MOCK=1 ללא רשת.
 * מקליט בדיוק את הבקשות שהאתר עושה לדפים שיש בהם מחלוקות מוכנות + הלוח היומי.
 *   npx tsx scripts/record-fixtures.ts
 */
import { SEED_DISPUTES } from "../src/data/disputes-seed";

/** המפרשים שמצוטטים במחלוקות של מראה מקום (כמו שדף הלימוד מחשב מהמסד) */
export function citedCommentators(ref: string): string[] {
  return [...new Set(SEED_DISPUTES.filter((d) => d.ref === ref).flatMap((d) => d.positions.flatMap((p) => p.holders.map((h) => h.slug))))];
}

async function main() {
  process.env.SEFARIA_RECORD = "1";
  const { getDailyLearning, getStudyText, bulkText } = await import("../src/lib/sefaria");
  await getDailyLearning();
  console.log("✓ לוח יומי");
  for (const ref of [...new Set(SEED_DISPUTES.map((d) => d.ref))]) {
    const t = await getStudyText(ref, { alsoLoad: citedCommentators(ref) });
    if (t.failedRefs?.length) throw new Error(`${ref}: ${t.failedRefs.length} פירושים לא נטענו — נסו שוב`);
    console.log(`✓ ${ref}: ${t.segments.length} קטעים`);
  }
  const external = SEED_DISPUTES.flatMap((d) => d.positions.flatMap((p) => p.holders.map((h) => h.sourceRef))).filter((r): r is string => !!r);
  for (const r of new Set(external)) await bulkText([r]);
  console.log("✓ מקורות חיצוניים");
}

if (require.main === module) main().catch((e) => (console.error(e), process.exit(1)));
