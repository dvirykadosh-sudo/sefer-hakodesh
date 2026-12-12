// בדיקות קצה-לקצה בדפדפן אמיתי (Playwright) מול שרת רץ.
// הרצה: npm run build && npm start   ואז בחלון אחר:   npm run test:e2e   (או BASE_URL=https://... npm run test:e2e)
// דורש Playwright מותקן (npm i -D playwright && npx playwright install chromium) — הוא לא חלק מהתלויות כדי שההתקנה תישאר קלה.
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  console.error("✗ Playwright לא מותקן. התקינו: npm i -D playwright && npx playwright install chromium");
  process.exit(2);
}

const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: "localhost,127.0.0.1" } : undefined;
const browser = await chromium.launch(proxy ? { proxy } : {});
const results = [];

async function check(name, fn) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && /Content Security Policy|Refused to/.test(m.text()) && errors.push(m.text()));
  const t0 = Date.now();
  try {
    await fn(page);
    if (errors.length) throw new Error(`שגיאות בדף: ${errors.slice(0, 3).join(" | ")}`);
    results.push([true, name, Date.now() - t0]);
  } catch (e) {
    results.push([false, `${name}: ${e.message.split("\n")[0]}`, Date.now() - t0]);
  } finally {
    await page.close();
  }
}

await check("דף הבית נטען עם תיבת השאלה", async (p) => {
  await p.goto(`${BASE}/`);
  await p.getByRole("search").first().waitFor();
});
await check("שאל: גימטריה", async (p) => {
  await p.goto(`${BASE}/ask?q=${encodeURIComponent("גימטריה של שלום")}`);
  await p.getByText("376").first().waitFor({ timeout: 20000 });
});
await check("מסך לימוד: בראשית א ובחירת קטע", async (p) => {
  await p.goto(`${BASE}/study/Genesis.1`);
  const seg = p.locator("button.seg-num").nth(2);
  await seg.waitFor({ timeout: 30000 });
  await seg.click();
  await p.waitForURL(/Genesis\.1\.3/, { timeout: 10000 });
});
await check("חיפוש בספרייה", async (p) => {
  await p.goto(`${BASE}/search?q=${encodeURIComponent("בראשית ברא")}`);
  await p.locator("[data-hit]").first().waitFor({ timeout: 30000 });
});
await check("מפת המחלוקות", async (p) => {
  await p.goto(`${BASE}/disputes`);
  await p.getByRole("heading", { level: 1 }).waitFor();
});
await check("הלימוד שלי ותוכניות", async (p) => {
  await p.goto(`${BASE}/me`);
  await p.getByRole("heading", { level: 1 }).waitFor();
  await p.goto(`${BASE}/plans`);
  await p.locator("[data-tehillim-month]").waitFor();
});
await check("עמוד 404 ידידותי", async (p) => {
  const r = await p.goto(`${BASE}/no-such-page-xyz`);
  if (r?.status() !== 404) throw new Error(`סטטוס ${r?.status()}`);
});

await browser.close();
for (const [ok, name, ms] of results) console.log(`${ok ? "✓" : "✗"} ${name} (${ms}ms)`);
const failed = results.filter((r) => !r[0]).length;
console.log(failed ? `\n${failed} נכשלו מתוך ${results.length}` : `\nכל ${results.length} הבדיקות עברו`);
process.exit(failed ? 1 : 0);
