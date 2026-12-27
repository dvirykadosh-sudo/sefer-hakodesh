// הבנייה ב-Vercel. הסכמה והמחלוקות המוכנות נכתבות למסד רק בבנייה של האתר החי, אף פעם לא בתצוגה מקדימה.
// db push בלי --accept-data-loss: שינוי שמוחק נתונים עוצר את הבנייה במקום למחוק.
import { execSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";

const run = (c, env = {}) => execSync(c, { stdio: "inherit", env: { ...process.env, ...env } });
if (!/^postgres(ql)?:/.test(process.env.DATABASE_URL ?? "")) throw new Error("[vercel] DATABASE_URL חסר או אינו PostgreSQL. מחברים מסד Neon לפרויקט ובונים שוב.");
run("npx prisma generate");
if (process.env.VERCEL_ENV === "production") {
  run("npx prisma db push");
  run("npx prisma db seed", { SEED_ONLY_NEW: "1" });
}
run("npx next build");

// ה-CSP של דף שנבנה מראש הוא רשימת טביעות אצבע של הקוד שבו. ב-Vercel קובצי ה-HTML לא מגיעים לפונקציה, ולכן מחשבים את הרשימה כאן
const pages = {}, routes = JSON.parse(readFileSync(".next/prerender-manifest.json", "utf8")).routes;
const renewed = [];
for (const [route, r] of [...Object.entries(routes), ["/_not-found", {}], ["/_global-error", {}]]) {
  const f = path.join(".next/server/app", `${route === "/" ? "index" : route.slice(1)}.html`);
  if (!existsSync(f)) continue;
  if (r.initialRevalidateSeconds) renewed.push(route);
  const out = new Set();
  for (const [, attrs, body] of readFileSync(f, "utf8").matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\ssrc=/i.test(attrs) || /\stype="application\/(ld\+)?json"/i.test(attrs)) continue;
    out.add(`sha256-${createHash("sha256").update(body, "utf8").digest("base64")}`);
  }
  pages[route] = [...out];
}
// דף שמתחדש לבדו מחליף את הקוד שבו, והרשימה לא תתאים לו: דף כזה צריך perRequest() (ראו src/lib/per-request.ts)
if (renewed.length) throw new Error(`[vercel] דפים שמתחדשים בלי perRequest: ${renewed.join(", ")}`);
writeFileSync("content/csp/hashes.json", JSON.stringify(pages));
console.log(`[vercel] CSP: ${Object.keys(pages).length} דפים`);
