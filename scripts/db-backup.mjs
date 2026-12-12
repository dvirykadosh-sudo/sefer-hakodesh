// גיבוי מסד הנתונים (SQLite): עותק עקבי של הקובץ לתיקיית backups/ עם חותמת זמן; שומר את 14 האחרונים.
// הרצה: npm run db:backup   (לתזמון אוטומטי — cron, למשל: 0 3 * * * cd /app && npm run db:backup)
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join, resolve, dirname } from "node:path";

function dbPath() {
  let url = process.env.DATABASE_URL;
  if (!url && existsSync(".env")) url = /^DATABASE_URL\s*=\s*"?([^"\n]+)"?/m.exec(readFileSync(".env", "utf8"))?.[1];
  url ??= "file:./dev.db";
  if (!url.startsWith("file:")) throw new Error("db:backup תומך רק ב-SQLite (DATABASE_URL=file:...)");
  // נתיב יחסי ב-Prisma נמדד מתיקיית prisma/
  const p = url.slice(5);
  return p.startsWith("/") ? p : resolve("prisma", p);
}

const src = dbPath();
if (!existsSync(src)) {
  console.error(`✗ לא נמצא מסד נתונים ב-${src}`);
  process.exit(1);
}
const dir = resolve(process.env.BACKUP_DIR ?? "backups");
mkdirSync(dir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const dest = join(dir, `sefer-${stamp}.db`);
copyFileSync(src, dest);
// קובץ יומן (journal) פתוח — מעתיקים גם אותו כדי שהעותק יהיה שלם
if (existsSync(`${src}-journal`)) copyFileSync(`${src}-journal`, `${dest}-journal`);
const keep = Number(process.env.BACKUP_KEEP ?? 14);
const old = readdirSync(dir)
  .filter((f) => /^sefer-.*\.db$/.test(f))
  .sort()
  .reverse()
  .slice(keep);
for (const f of old) {
  rmSync(join(dir, f));
  rmSync(join(dir, `${f}-journal`), { force: true });
}
console.log(`✓ גובה: ${dest} (${(statSync(dest).size / 1024).toFixed(0)}KB) · נשמרים ${keep} אחרונים${old.length ? ` · נמחקו ${old.length} ישנים` : ""} · מקור: ${dirname(src)}`);
