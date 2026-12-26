// בדיקת שחזור: לוקח את הגיבוי האחרון, משחזר לתיקייה זמנית ומוודא שהמסד שלם ושכל הטבלאות נקראות. המסד הפעיל אינו משתנה.
//   npm run db:restore-test
import { copyFileSync, existsSync, mkdtempSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createClient } from "@libsql/client";
const dir = resolve(process.env.BACKUP_DIR ?? "backups");
const last = existsSync(dir) ? readdirSync(dir).filter((f) => /^sefer-.*\.db$/.test(f)).sort().pop() : null;
if (!last) { console.error("✗ אין גיבוי לבדוק. הריצו קודם npm run db:backup"); process.exit(1); }
const tmp = mkdtempSync(join(tmpdir(), "sefer-restore-")), file = join(tmp, "restored.db");
copyFileSync(join(dir, last), file);
if (existsSync(join(dir, `${last}-journal`))) copyFileSync(join(dir, `${last}-journal`), `${file}-journal`);
const db = createClient({ url: `file:${file.replace(/\\/g, "/")}` });
let ok = true;
try {
  const check = String(Object.values((await db.execute("PRAGMA integrity_check")).rows[0])[0]);
  if (check !== "ok") { ok = false; console.error("✗ המסד המשוחזר אינו שלם:", check); }
  const tables = (await db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_prisma%'")).rows.map((r) => String(r.name));
  const n = {}; for (const t of tables) n[t] = Number((await db.execute(`SELECT count(*) AS n FROM "${t.replace(/"/g, "")}"`)).rows[0].n);
  if (!n.Dispute) { ok = false; console.error("✗ אין מחלוקות במסד המשוחזר"); }
  console.log(`${ok ? "✓ השחזור עבד" : "✗ השחזור נכשל"}: ${last}, ${(statSync(file).size / 1024).toFixed(0)}KB.`, Object.entries(n).map(([k, v]) => `${k}: ${v}`).join(", "));
} catch (e) { ok = false; console.error("✗ השחזור נכשל:", e.message); }
db.close();
try { rmSync(tmp, { recursive: true, force: true }); } catch { /* ב-Windows הקובץ משתחרר רק בסוף */ }
process.exitCode = ok ? 0 : 1;
