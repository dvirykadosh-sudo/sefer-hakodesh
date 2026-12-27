import { createHash, randomBytes } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { buildCsp, PROD } from "./csp";
import { themeInitScript } from "./theme-init";

const sha = (s: string) => `sha256-${createHash("sha256").update(s, "utf8").digest("base64")}`;
/** טביעות האצבע של הקוד המוטמע בקובץ HTML. JSON ו-JSON-LD הם נתונים ואינם רצים */
export function scriptHashes(html: string): string[] {
  const out = new Set<string>();
  for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\ssrc=/i.test(attrs) || /\stype="application\/(ld\+)?json"/i.test(attrs)) continue;
    out.add(sha(body));
  }
  return [...out];
}
/** ב-Vercel: הרשימה שחושבה בסוף הבנייה (scripts/vercel-build.mjs) */
let built: Record<string, string[]> | null = null;
function builtHashes(): Record<string, string[]> {
  if (built) return built;
  try { built = JSON.parse(readFileSync(join(process.cwd(), "content", "csp", "hashes.json"), "utf8")) as Record<string, string[]>; } catch { built = {}; }
  return built;
}
const ROOT = () => join(/* turbopackIgnore: true */ process.cwd(), ".next");
let known: Set<string> | null = null;
function prerendered(): Set<string> {
  if (known) return known;
  if (process.env.VERCEL) return (known = new Set(Object.keys(builtHashes())));
  try { known = new Set(Object.keys(JSON.parse(readFileSync(join(ROOT(), "prerender-manifest.json"), "utf8")).routes)); } catch { known = new Set(); }
  return known;
}
const cache = new Map<string, { at: number; l: string[] }>();
/** נשמר בזיכרון עד שהקובץ משתנה: יש דפים שמתחדשים כל כמה דקות */
function hashesOf(name: string): string[] | null {
  if (process.env.VERCEL) return builtHashes()[name === "index" ? "/" : `/${name}`] ?? null;
  const f = join(ROOT(), "server", "app", `${name}.html`);
  try {
    const at = statSync(f).mtimeMs, c = cache.get(name); if (c?.at === at) return c.l;
    const l = scriptHashes(readFileSync(f, "utf8")); cache.set(name, { at, l }); return l;
  } catch { return null; }
}
const clean = (p: string) => { try { return decodeURIComponent(p).replace(/(.)\/+$/, "$1"); } catch { return p; } };
/** המדיניות לבקשה אחת. nonce חוזר רק כשהדף נבנה עכשיו */
export function cspFor(path: string): { csp: string; nonce: string | null } {
  const embed = path.startsWith("/embed/") ? "*" : "'self'";
  if (!PROD) return { csp: buildCsp([], embed), nonce: null };
  const p = clean(path), key = prerendered().has(p) ? p : prerendered().has(path) ? path : null;
  const l = key ? hashesOf(key === "/" ? "index" : key.slice(1)) : null;
  if (l) return { csp: buildCsp(l, embed), nonce: null };
  const nonce = randomBytes(18).toString("base64");
  // כתובת שאינה קיימת מקבלת את דף ה-404 שנבנה מראש, ולכן גם הוא ברשימה
  return { csp: buildCsp([`nonce-${nonce}`, sha(themeInitScript), ...(hashesOf("_not-found") ?? []), ...(hashesOf("_global-error") ?? [])], embed), nonce };
}
