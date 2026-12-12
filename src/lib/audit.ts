import "server-only";
import { prisma } from "./db";

/** רישום פעולת עורך ביומן (נכשל בשקט — היומן לעולם לא חוסם פעולה) */
export async function logAction(action: string, summary: string, targetId?: string | null): Promise<void> {
  try {
    await prisma.auditLog.create({ data: { action, summary: summary.slice(0, 300), targetId: targetId ?? null } });
  } catch (e) {
    console.error("[audit] failed", e);
  }
}
