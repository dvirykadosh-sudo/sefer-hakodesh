// afterPack של electron-builder — מעתיק את שרת ה-Next העצמאי (כולל node_modules)
// אל resources של האפליקציה הארוזה. נחוץ כי electron-builder מסנן node_modules מ-extraResources.
const path = require("node:path");
const fs = require("node:fs");

exports.default = async function afterPack(context) {
  const projectRoot = path.resolve(__dirname, "..");
  const src = path.join(projectRoot, ".next", "standalone");
  const dst = path.join(context.appOutDir, "resources", "standalone");

  if (!fs.existsSync(src)) throw new Error("afterPack: אין .next/standalone — הריצו npm run app:build");

  fs.rmSync(dst, { recursive: true, force: true });
  fs.cpSync(src, dst, { recursive: true, dereference: true });

  // לא משייטים את .env — משתני הסביבה נקבעים ע"י תהליך ה-Electron
  fs.rmSync(path.join(dst, ".env"), { force: true });

  const hasNext = fs.existsSync(path.join(dst, "node_modules", "next"));
  console.log(`[after-pack] הועתק standalone אל resources (node_modules/next: ${hasNext ? "קיים" : "חסר!"})`);
  if (!hasNext) throw new Error("afterPack: node_modules/next לא הועתק");
};
