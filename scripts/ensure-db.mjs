// מוודא שקיים מסד נתונים מקומי מאוכלס לפני הפעלת האתר.
// רץ אוטומטית לפני `npm run dev` ו-`npm start`.
import { existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dbFile = path.join(root, "prisma", "dev.db");

if (!existsSync(dbFile)) {
  console.log("[ספר הקודש] יוצר מסד נתונים מקומי ומאכלס מחלוקות מוכנות מראש...");
  execSync("npx prisma db push --skip-generate", { cwd: root, stdio: "inherit" });
  execSync("npx prisma db seed", { cwd: root, stdio: "inherit" });
}
