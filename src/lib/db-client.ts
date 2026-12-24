import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "@prisma/client";
import { databaseUrl } from "../../prisma/url";

/** לקוח מסד נתונים חדש (Prisma 7 מתחבר דרך מתאם). משמש את השרת, את ה-seed ואת הסקריפטים */
export const createPrisma = () => new PrismaClient({ adapter: new PrismaLibSql({ url: databaseUrl(process.env.DATABASE_URL) }) });
