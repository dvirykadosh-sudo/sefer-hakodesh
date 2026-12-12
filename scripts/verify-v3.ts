/**
 * בדיקה שהשליפה המהירה (v3 — פרק שלם של מפרש בבקשה אחת) מחזירה בדיוק את אותו טקסט כמו bulktext לפי ref.
 *   npx tsx scripts/verify-v3.ts Genesis.1 Berakhot.2a Jerusalem_Talmud_Berakhot.1
 */
import { bulkText, fetchTexts, getCommentaryLinks, buildSegments, getRawText, anchorResolver, assignLinks } from "../src/lib/sefaria";
import { normalizeHebrew } from "../src/lib/text-utils";

async function main() {
  process.env.SEFARIA_PERSIST = "0";
  let bad = 0;
  for (const ref of process.argv.slice(2)) {
    const [raw, links] = await Promise.all([getRawText(ref), getCommentaryLinks(ref)]);
    const { ref: r, segments } = buildSegments(raw, ref);
    const eager = assignLinks(links, anchorResolver(r, segments)).filter((a) => a.info.primary).map((a) => a.link.sourceRef);
    const t0 = Date.now();
    const fast = await fetchTexts(eager);
    const t1 = Date.now();
    const slow = await bulkText(eager);
    const t2 = Date.now();
    let same = 0;
    const diffs: string[] = [];
    for (const k of eager) {
      const a = normalizeHebrew(fast.texts[k] ?? "");
      const b = normalizeHebrew(slow.texts[k] ?? "");
      if (a === b) same++;
      else if (diffs.length < 3) diffs.push(`${k}\n      v3:   ${a.slice(0, 70)}\n      bulk: ${b.slice(0, 70)}`);
    }
    const diff = eager.length - same;
    bad += diff;
    console.log(`${diff ? "✗" : "✓"} ${ref}: ${same}/${eager.length} זהים · v3 ${((t1 - t0) / 1000).toFixed(1)}s מול bulktext ${((t2 - t1) / 1000).toFixed(1)}s`);
    for (const d of diffs) console.log("    " + d);
  }
  process.exit(bad ? 1 : 0);
}
main();
