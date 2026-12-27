import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "prisma/config";
import { databaseUrl, isPostgres } from "./prisma/url";

const root = import.meta.dirname;
// Prisma 7 לא קורא ‎.env בעצמו
try {
  process.loadEnvFile(path.join(root, ".env"));
} catch {
  // אין קובץ ‎.env: משתמשים במשתני הסביבה ובברירת המחדל
}

// סכמה אחת לשני המסדים: כש-DATABASE_URL הוא PostgreSQL נוצר ממנה עותק עם provider מתאים (לא נשמר ב-git)
let schema = "prisma/schema.prisma";
const postgres = isPostgres(process.env.DATABASE_URL);
if (postgres) {
  const src = readFileSync(path.join(root, schema), "utf8"), out = src.replace('provider = "sqlite"', 'provider = "postgresql"');
  if (out === src) throw new Error("prisma.config: לא נמצא provider = \"sqlite\" בסכמה");
  schema = "prisma/generated/schema.prisma";
  mkdirSync(path.join(root, "prisma/generated"), { recursive: true });
  writeFileSync(path.join(root, schema), out);
}
// שינויי סכמה עוברים בחיבור הישיר ולא דרך ה-pooler. DATABASE_URL_UNPOOLED הוא השם שהחיבור של Neon ל-Vercel נותן
const direct = process.env.DIRECT_URL || process.env.DATABASE_URL_UNPOOLED;

export default defineConfig({
  schema,
  migrations: { seed: "tsx prisma/seed.ts" },
  datasource: { url: (postgres && direct) || databaseUrl(process.env.DATABASE_URL, root) },
});
