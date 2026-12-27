import type { PrismaClient } from "@prisma/client";
import { createPrisma } from "./db-client";

// לקוח אחד לכל תהליך, גם בייצור: כך שום מודול שנטען פעמיים לא פותח חיבורים מיותרים
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = (globalForPrisma.prisma ??= createPrisma());
