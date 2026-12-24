import { createPrisma } from "../src/lib/db-client";
import { SEED_COMMENTATORS, SEED_DISPUTES } from "../src/data/disputes-seed";
import { importDispute, upsertCommentators, validateDispute } from "../src/data/import";

const prisma = createPrisma();

async function main() {
  const errors = SEED_DISPUTES.flatMap((d, i) => validateDispute(d, i));
  if (errors.length) throw new Error(`נתוני seed לא תקינים:\n${errors.join("\n")}`);
  await upsertCommentators(prisma, SEED_COMMENTATORS);
  let created = 0;
  let updated = 0;
  for (const d of SEED_DISPUTES) {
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
