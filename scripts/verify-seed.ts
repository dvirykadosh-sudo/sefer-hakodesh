/**
 * בדיקת המחלוקות המוכנות מראש (וגם אלו שבמסד, עם --db) מול Sefaria החי.
 * משתמש באותה בדיקה של עורך המחלוקות ושל הצעות הקהילה (src/lib/dispute-validate.ts):
 *  - anchorText נמצא בקטע שהוגדר (או שהעיגון מחדש מוצא אותו)
 *  - כל sourceRef של מפרש קיים, ושייך למפרש הנכון
 *  - אם אין sourceRef — יש פירוש של המפרש בקטע
 *
 *   npx tsx scripts/verify-seed.ts [--db]
 */
import { getStudyText } from "../src/lib/sefaria";
import { validateDisputeLive } from "../src/lib/dispute-validate";
import { SEED_DISPUTES } from "../src/data/disputes-seed";
import type { SeedDispute } from "../src/data/disputes-seed";

async function loadDisputes(): Promise<SeedDispute[]> {
  if (!process.argv.includes("--db")) return SEED_DISPUTES;
  const { createPrisma } = await import("../src/lib/db-client");
  const prisma = createPrisma();
  const rows = await prisma.dispute.findMany({ include: { positions: { orderBy: { order: "asc" }, include: { holders: { include: { commentator: true } } } } } });
  await prisma.$disconnect();
  return rows.map((d) => ({
    ref: d.ref,
    segment: d.segment,
    anchorText: d.anchorText ?? undefined,
    topic: d.topic,
    question: d.question,
    nafkaMina: d.nafkaMina,
    positions: d.positions.map((p) => ({ label: p.label, summary: p.summary, holders: p.holders.map((h) => ({ slug: h.commentator.slug, quote: h.quote, sourceRef: h.sourceRef ?? undefined, dibur: h.dibur ?? undefined })) })),
  }));
}

async function main() {
  const disputes = await loadDisputes();
  let problems = 0;
  let external = 0;
  let quotes = 0;
  const refs = [...new Set(disputes.map((d) => d.ref))];
  for (const ref of refs) {
    const ds = disputes.filter((d) => d.ref === ref);
    const cited = [...new Set(ds.flatMap((d) => d.positions.flatMap((p) => p.holders.map((h) => h.slug))))];
    const text = await getStudyText(ref, { alsoLoad: cited });
    console.log(`\n▶ ${ref} (${text.segments.length} קטעים)`);
    for (const d of ds) {
      const r = await validateDisputeLive(d, text);
      const bad = r.checks.filter((c) => c.level === "error" || c.level === "warn");
      const notes = r.checks.filter((c) => c.level === "info" && /מפרש את קטע/.test(c.message));
      problems += r.checks.filter((c) => c.level === "error").length;
      external += r.externalVerified;
      quotes += r.checks.filter((c) => c.level === "ok" && c.message.includes("מילה במילה")).length;
      console.log(
        `  ${r.ok ? (bad.length ? "!" : "✓") : "✗"} [${d.segment}] ${d.topic}${notes.length ? `  (${notes.map((n) => n.message.split(":")[0] + " → אחר").join(", ")})` : ""}` +
          bad.map((c) => `\n      - ${c.level === "error" ? "שגיאה" : "אזהרה"}: ${c.message}`).join(""),
      );
    }
  }
  console.log(`\n${external} מקורות חיצוניים אומתו מול Sefaria`);
  console.log(`${quotes} ציטוטים (כל מה שבתוך מירכאות) תואמים את המקור מילה במילה`);
  console.log(problems ? `✗ ${problems} שגיאות` : `✓ כל ${disputes.length} המחלוקות מעוגנות נכון`);
  process.exit(problems ? 1 : 0);
}
main();
