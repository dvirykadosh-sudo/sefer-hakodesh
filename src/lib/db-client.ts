import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { databaseUrl, isPostgres } from "../../prisma/url";

/** לקוח מסד נתונים חדש (Prisma 7 מתחבר דרך מתאם): PostgreSQL באתר החי, SQLite במחשב. משמש את השרת, את ה-seed ואת הסקריפטים */
export const createPrisma = () => {
  const url = databaseUrl(process.env.DATABASE_URL);
  // בכל מופע של השרת מעט חיבורים: ב-Neon הכתובת עוברת דרך pooler, ושם החיבורים משותפים
  return new PrismaClient({ adapter: isPostgres(url) ? new PrismaPg({ connectionString: url, max: 5, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 10_000 }) : new PrismaLibSql({ url }) });
};
