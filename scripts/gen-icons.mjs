// מייצר את אייקוני האפליקציה והאתר מתוך build/logo.svg
// שימוש: node scripts/gen-icons.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import pngToIco from "png-to-ico";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const svg = readFileSync(path.join(root, "build", "logo.svg"));
const buildDir = path.join(root, "build");
const publicDir = path.join(root, "public");
mkdirSync(buildDir, { recursive: true });

const png = (size) => sharp(svg, { density: 384 }).resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png();

// אייקון ראשי לאלקטרון (electron-builder מייצר ממנו את ה-.ico/.icns בעת הצורך)
await png(1024).toFile(path.join(buildDir, "icon.png"));

// אייקוני האתר (PWA)
await png(192).toFile(path.join(publicDir, "icon-192.png"));
await png(512).toFile(path.join(publicDir, "icon-512.png"));
await png(512).toFile(path.join(publicDir, "icon-maskable-512.png"));
await png(180).toFile(path.join(publicDir, "apple-touch-icon.png"));

// קובץ .ico לוינדוס (כמה גדלים)
const icoSizes = [16, 24, 32, 48, 64, 128, 256];
const buffers = await Promise.all(icoSizes.map((s) => png(s).toBuffer()));
writeFileSync(path.join(buildDir, "icon.ico"), await pngToIco(buffers));

console.log("[icons] נוצרו: build/icon.png, build/icon.ico, public/icon-*.png");
