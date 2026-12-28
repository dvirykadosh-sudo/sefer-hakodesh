// טביעות האצבע של הקוד המוטמע בכל דף שנבנה מראש. ה-CSP של הדף הוא הרשימה הזאת (src/lib/csp-hashes.ts)
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

export const FILE = "content/csp/hashes.json";
/** @param {[string, string, boolean][]} list כתובת, קובץ HTML, והאם הדף מתחדש לבדו */
export function writePages(list) {
  const pages = {}, renewed = [];
  for (const [route, file, renews] of list) {
    if (!existsSync(file)) continue;
    if (renews) renewed.push(route);
    const out = new Set();
    for (const [, attrs, body] of readFileSync(file, "utf8").matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (/\ssrc=/i.test(attrs) || /\stype="application\/(ld\+)?json"/i.test(attrs)) continue;
      out.add(`sha256-${createHash("sha256").update(body, "utf8").digest("base64")}`);
    }
    pages[route] = [...out];
  }
  // דף שמתחדש לבדו מחליף את הקוד שבו, והרשימה לא תתאים לו: דף כזה צריך perRequest() (ראו src/lib/per-request.ts)
  if (renewed.length) throw new Error(`[vercel] דפים שמתחדשים בלי perRequest: ${renewed.join(", ")}`);
  const n = Object.keys(pages).length;
  // רשימה ריקה הייתה חוסמת את הקוד בכל דף שנבנה מראש: עדיף שהבנייה תיכשל
  if (n < 500 || !pages["/_global-error"]) throw new Error(`[vercel] רשימת ה-CSP חלקית: ${n} דפים`);
  writeFileSync(FILE, JSON.stringify(pages));
  console.log(`[vercel] CSP: ${n} דפים`);
}
