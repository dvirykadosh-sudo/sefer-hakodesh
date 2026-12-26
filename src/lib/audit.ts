import "server-only";
import { rowHash, verifyRows } from "./audit-chain";
import { prisma } from "./db";
let line: Promise<void> = Promise.resolve();
/** רישום פעולת עורך ביומן (נכשל בשקט: היומן לעולם לא חוסם פעולה). הרישומים נכתבים בזה אחר זה כדי שהשרשרת תישאר רצופה */
export function logAction(action: string, summary: string, targetId?: string | null): Promise<void> {
  line = line.then(async () => {
    try {
      const last = await prisma.auditLog.findFirst({ where: { seq: { not: null } }, orderBy: { seq: "desc" } });
      const row = { seq: (last?.seq ?? 0) + 1, at: new Date(), action, targetId: targetId ?? null, summary: summary.slice(0, 300) };
      await prisma.auditLog.create({ data: { ...row, hash: rowHash(last?.hash ?? "", row) } });
    } catch (e) {
      console.error("[audit] failed", e);
    }
  });
  return line;
}
export async function checkChain() {
  try { return verifyRows(await prisma.auditLog.findMany({ where: { seq: { not: null } }, orderBy: { seq: "asc" } })); } catch (e) { console.error("[audit] check failed", e); return null; }
}
