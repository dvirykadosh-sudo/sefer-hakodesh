// מעתיק את הקבצים הסטטיים ואת public אל תיקיית ה-standalone, כדי שהשרת הנייד יגיש הכול.
// רץ אחרי `next build` ולפני אריזת Electron.
import { cpSync, existsSync, rmSync, readdirSync, realpathSync } from "node:fs";
import path from "node:path";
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
cpSync(pubSrc, pubDst, { recursive: true });

// ספריית ספרי הקודש (נקראת מהדיסק בזמן ריצה)
const libSrc = path.join(root, "content", "library");
if (existsSync(libSrc)) cpSync(libSrc, path.join(standalone, "content", "library"), { recursive: true });

// מחליפים symlinks בעותקים אמיתיים כדי שהאריזה תעבוד
dereferenceSymlinks(standalone);

console.log("[prep-standalone] הועתקו .next/static ו-public, וה-symlinks הוחלפו בעותקים ב-", path.relative(root, standalone));
