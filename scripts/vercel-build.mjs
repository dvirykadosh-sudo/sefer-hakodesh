// הבנייה ב-Vercel. הסכמה והמחלוקות המוכנות נכתבות למסד רק בבנייה של האתר החי, אף פעם לא בתצוגה מקדימה.
// db push בלי --accept-data-loss: שינוי שמוחק נתונים עוצר את הבנייה במקום למחוק.
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { writePages } from "./csp-pages.mjs";

const run = (c, env = {}) => execSync(c, { stdio: "inherit", env: { ...process.env, ...env } });
if (!/^postgres(ql)?:/.test(process.env.DATABASE_URL ?? "")) throw new Error("[vercel] DATABASE_URL חסר או אינו PostgreSQL. מחברים מסד Neon לפרויקט ובונים שוב.");
run("npx prisma generate");
if (process.env.VERCEL_ENV === "production") {
  run("npx prisma db push");
  run("npx prisma db seed", { SEED_ONLY_NEW: "1" });
}
// המתאם של Vercel אורז את הפונקציות בתוך next build. העטיפה כותבת לפני כן את רשימת ה-CSP, כי קובצי ה-HTML לא מגיעים לפונקציה
const inner = process.env.NEXT_ADAPTER_PATH;
run("npx next build", inner ? { INNER_ADAPTER_PATH: inner, NEXT_ADAPTER_PATH: path.resolve("scripts/vercel-adapter.mjs") } : {});
if (inner) {
  if (!existsSync(".next/csp-packed")) throw new Error("[vercel] העטיפה של המתאם לא רצה");
} else {
  // בנייה בלי מתאם: האריזה מתחילה רק אחרי הסקריפט
  const routes = JSON.parse(readFileSync(".next/prerender-manifest.json", "utf8")).routes;
  writePages([...Object.entries(routes), ["/_not-found", {}], ["/_global-error", {}]].map(([r, v]) => [r, path.join(".next/server/app", `${r === "/" ? "index" : r.slice(1)}.html`), !!v.initialRevalidateSeconds]));
}
