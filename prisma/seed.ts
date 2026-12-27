import { createPrisma } from "../src/lib/db-client";
import { SEED_COMMENTATORS, SEED_DISPUTES } from "../src/data/disputes-seed";
import { parseUrlRef } from "@/lib/refs";
import { importDispute, upsertCommentators, validateDispute } from "../src/data/import";

const prisma = createPrisma();

async function main() {
  const errors = SEED_DISPUTES.flatMap((d, i) => validateDispute(d, i));
  if (errors.length) throw new Error(`נתוני seed לא תקינים:\n${errors.join("\n")}`);
  await upsertCommentators(prisma, SEED_COMMENTATORS);
  let created = 0;
  let updated = 0;
  // במסד קבוע (האתר החי) מוסיפים רק מחלוקות חדשות: כך הקישורים למחלוקות ותיקוני העורך נשמרים בין פריסות
  const have = process.env.SEED_ONLY_NEW === "1" ? new Set((await prisma.dispute.findMany({ select: { ref: true, topic: true } })).map((d) => `${d.ref}|${d.topic}`)) : null;
  for (const d of SEED_DISPUTES) {
    if (have?.has(`${parseUrlRef(d.ref)?.base}|${d.topic}`)) continue;
    if ((await importDispute(prisma, d)).result === "created") created++;
    else updated++;
  }
  const total = await prisma.dispute.count();
  console.log(`[seed] ${SEED_COMMENTATORS.length} מפרשים · ${created} מחלוקות חדשות · ${updated} עודכנו · סה״כ במסד: ${total}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
