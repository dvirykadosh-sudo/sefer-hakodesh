// מעתיק את הקבצים הסטטיים ואת public אל תיקיית ה-standalone, כדי שהשרת הנייד יגיש הכול.
// רץ אחרי `next build` ולפני אריזת Electron.
import { copyFileSync, cpSync, existsSync, mkdirSync, rmSync, readdirSync, realpathSync } from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";
import { fileURLToPath } from "node:url";

/**
 * מחליף קישורים סימבוליים בעותקים אמיתיים.
 * Next יוצר symlink ל-@prisma/client, ו-7-Zip של electron-builder נכשל עליו בוינדוס.
 */
function dereferenceSymlinks(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isSymbolicLink()) {
      let target;
      try {
        target = realpathSync(full);
      } catch {
        rmSync(full, { force: true }); // קישור שבור — פשוט מסירים
        continue;
      }
      rmSync(full, { recursive: true, force: true });
      cpSync(target, full, { recursive: true, dereference: true });
    } else if (entry.isDirectory()) {
      dereferenceSymlinks(full);
    }
  }
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const standalone = path.join(root, ".next", "standalone");
if (!existsSync(standalone)) {
  console.error("[prep-standalone] אין .next/standalone — הריצו קודם npm run build");
  process.exit(1);
}

// נכסים סטטיים (/_next/static)
const staticSrc = path.join(root, ".next", "static");
const staticDst = path.join(standalone, ".next", "static");
rmSync(staticDst, { recursive: true, force: true });
cpSync(staticSrc, staticDst, { recursive: true });

// קבצי public (אייקונים, sw.js וכו')
const pubSrc = path.join(root, "public");
const pubDst = path.join(standalone, "public");
rmSync(pubDst, { recursive: true, force: true });
// קובצי ה-PDF (כ-220MB) אינם נארזים: התוכנה מורידה כל אחד מהם מהאתר כשמבקשים אותו (electron/main.cjs)
cpSync(pubSrc, pubDst, { recursive: true, filter: (f) => !["pdf", "word"].includes(path.relative(pubSrc, f)) });

// הטקסטים שנקראים מהדיסק בזמן ריצה: ספרי הקודש, הסידור והמחזור, הספרים השמורים והמילון
for (const dir of ["library", "siddur", "texts", "comments", "lashon", "chok", "tanakh", "learn", "mishnah", "halacha", "musar", "know", "targum"]) {
  const from = path.join(root, "content", dir);
  if (existsSync(from)) cpSync(from, path.join(standalone, "content", dir), { recursive: true });
}

// מחליפים symlinks בעותקים אמיתיים כדי שהאריזה תעבוד
dereferenceSymlinks(standalone);

// מסד הזרע לתוכנה: עותק של המסד המקומי עם המחלוקות בלבד, בלי חדרים, הצעות, יומנים ומטמון
const seed = path.join(root, ".next", "seed", "dev.db");
mkdirSync(path.dirname(seed), { recursive: true });
copyFileSync(path.join(root, "prisma", "dev.db"), seed);
const db = createClient({ url: `file:${seed.replace(/\\/g, "/")}` });
for (const t of ["ChavrutaMessage", "ChavrutaRoom", "AuditLog", "Report", "Suggestion", "SefariaCache"]) await db.execute(`DELETE FROM "${t}"`);
await db.execute("VACUUM");
const { rows } = await db.execute('SELECT count(*) AS n FROM "Dispute"');
db.close();
if (!Number(rows[0].n)) { console.error("[prep-standalone] אין מחלוקות במסד: הריצו npm run db:seed"); process.exit(1); }

console.log("[prep-standalone] הועתקו .next/static ו-public, וה-symlinks הוחלפו בעותקים ב-", path.relative(root, standalone));
