import path from "node:path";
import { defineConfig } from "prisma/config";
import { databaseUrl } from "./prisma/url";

// Prisma 7 לא קורא ‎.env בעצמו
try {
  process.loadEnvFile(path.join(import.meta.dirname, ".env"));
} catch {
  // אין קובץ ‎.env: משתמשים במשתני הסביבה ובברירת המחדל
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { seed: "tsx prisma/seed.ts" },
  datasource: { url: databaseUrl(process.env.DATABASE_URL, import.meta.dirname) },
});
