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
// PW_CHANNEL=chrome / msedge: שימוש בדפדפן שכבר מותקן במחשב, בלי הורדה
const browser = await chromium.launch({ ...(proxy ? { proxy } : {}), ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}) });
const results = [];
// SHARD=1/2: רק חלק מהבדיקות, כדי להריץ שני חלקים במקביל
const [PART, PARTS] = (process.env.SHARD ?? "1/1").split("/").map(Number);
let turn = 0;

async function check(name, fn) {
  if (turn++ % PARTS !== PART - 1) return;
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

await check("מבקר חדש: צעדים ראשונים, ילדים ותפריט הטלפון", async (p) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto(`${BASE}/`);
  await p.locator("[data-doors]").getByRole("link", { name: "אני רק מתחיל" }).click();
  await p.waitForURL(/\/start$/);
  await p.locator("[data-start-rashi] li").first().waitFor();
  if ((await p.locator("[data-start-rashi] li").count()) !== 7) throw new Error("פסוק בכתב רש״י");
  await p.locator("[data-start-first]").click();
  await p.waitForURL(/\/study\/Genesis/);
  await p.locator("[data-full-view]").click({ timeout: 20000 });
  await p.getByRole("radiogroup", { name: "מצב תצוגה" }).first().waitFor();
  await p.goto(`${BASE}/kids`);
  await p.locator("[data-kids-week]").click();
  await p.waitForURL(/\/kids\/[a-z-]+$/);
  await p.getByRole("button", { name: "פתיחת התפריט" }).click();
  if ((await p.locator("[data-menu-group]").count()) !== 6) throw new Error("קבוצות בתפריט");
  await p.goto(`${BASE}/teach`);
  if ((await p.locator("[data-teach-group]").count()) !== 4) throw new Error("קבוצות למורים");
});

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
  await p.waitForTimeout(600); // עד שהדף פעיל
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

await check("סידור: תוספות לפי תאריך", async (p) => {
  await p.goto(`${BASE}/siddur/weekday-shacharit`);
  await p.locator(".sd-day input[type=date]").fill("2026-12-07");
  await p.locator('[data-cond="chanukah"][data-on="1"]').first().waitFor();
  await p.locator(".sd-day input[type=date]").fill("2026-09-16");
  await p.locator('[data-cond="ten"][data-on="1"]').first().waitFor();
});
await check("סידור בטלפון: תוכן, גודל האות, מצב תפילה וחזרה למקום", async (p) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto(`${BASE}/machzor/selichot/seder`);
  const skip = p.getByRole("button", { name: "דלג", exact: true });
  if (await skip.count()) await skip.click();
  await p.locator(".sd-dock-toc").click();
  await p.locator("dialog[open]").getByRole("button", { name: "אבינו מלכנו", exact: true }).click();
  await p.locator(".sd-dock-toc").filter({ hasText: "אבינו מלכנו" }).waitFor();
  await p.getByRole("button", { name: "תצוגה", exact: true }).click();
  await p.getByRole("button", { name: "הגדלת האות" }).click();
  await p.keyboard.press("Escape");
  await p.locator("[data-dock] button[data-pray]").click();
  await p.locator("[data-site-header]").waitFor({ state: "hidden" });
  await p.locator("[data-dock] button[data-pray]").click();
  await p.locator("[data-site-header]").waitFor();
  await p.waitForTimeout(300);
  await p.goto(`${BASE}/machzor/selichot/seder`);
  await p.locator(".sd-back").waitFor();
  if ((await p.evaluate(() => scrollY)) < 2000) throw new Error("לא חזר למקום");
  if (!/1\.1/.test(await p.locator("[data-siddur]").getAttribute("style"))) throw new Error("גודל האות לא נשמר");
});
await check("חיפוש בסידור ובמחזור", async (p) => {
  await p.goto(`${BASE}/siddur/search?q=${encodeURIComponent("אל נורא עלילה")}`);
  await p.locator('a[href*="/machzor/yom-kippur/neila#p1"]').click();
  await p.getByRole("heading", { level: 1, name: "נעילה" }).waitFor();
});
await check("מצפן: חיישן מדומה", async (p) => {
  await p.goto(`${BASE}/compass`);
  await p.getByRole("button", { name: "הפעלת המצפן" }).click();
  await p.waitForTimeout(300);
  await p.evaluate(() => {
    const e = new Event("deviceorientationabsolute");
    Object.defineProperty(e, "alpha", { value: 270 });
    Object.defineProperty(e, "absolute", { value: true });
    for (let i = 0; i < 60; i++) window.dispatchEvent(e);
  });
  await p.locator("[data-compass-text]").filter({ hasText: /לפנות|פונים/ }).waitFor();
});
await check("ספרי הקודש: מצב ספר ודפדוף", async (p) => {
  await p.goto(`${BASE}/sifrei/is/1`);
  await p.locator("[data-open-book]").click();
  await p.locator(".pf").waitFor();
  await p.keyboard.press("ArrowLeft");
  await p.locator(".bk-foot").filter({ hasText: /עמוד [א-ת\d]/ }).waitFor();
});
await check("ספרי הקודש: סימון והערה נשמרים", async (p) => {
  await p.goto(`${BASE}/sifrei/ex/yitro`);
  await p.waitForTimeout(600);
  await p.locator(".sifrei-prose p").nth(2).click({ position: { x: 200, y: 12 } });
  await p.locator(".ur-dot").first().click();
  await p.locator("[data-para-menu] button", { hasText: "הערה" }).click();
  await p.locator("[data-para-menu] textarea").fill("הערת בדיקה");
  await p.goto(`${BASE}/sifrei/marks`);
  await p.getByText("הערת בדיקה").first().waitFor();
});

await check("מסך לימוד: מצב ספר מהתפריט", async (p) => {
  await p.addInitScript(() => localStorage.setItem("sefer:onboarded", "true"));
  await p.goto(`${BASE}/study/Genesis.1`, { waitUntil: "load" });
  // כשהמפרשים מגיעים המסך מתחלף לגרסה המלאה, ותפריט פתוח נסגר
  await p.waitForLoadState("networkidle");
  await p.waitForTimeout(500);
  await p.locator("[data-study-more] summary").click({ timeout: 8000 });
  await p.locator("[data-open-book-mode]").click({ timeout: 8000 });
  await p.locator(".pf").first().waitFor();
  await p.keyboard.press("Escape");
  await p.locator(".pf").first().waitFor({ state: "detached" });
});
await check("חברותא: הודעה מגיעה מיד לצד השני", async (p) => {
  const q = await (await browser.newContext()).newPage();
  try {
    await p.goto(`${BASE}/study/Genesis.1`, { waitUntil: "load" });
    // כשהמפרשים מגיעים המסך מתחלף לגרסה המלאה; לחיצה לפני כן הולכת לאיבוד
    await p.waitForLoadState("networkidle");
    await p.waitForTimeout(500);
    if (await p.locator("[data-tools-toggle][aria-expanded=false]").count()) await p.locator("[data-tools-toggle]").click();
    await p.getByRole("button", { name: "פתיחת חדר חברותא" }).click();
    await p.locator("#chv-name").fill("ראשון");
    await p.getByRole("button", { name: "פתיחת חדר", exact: true }).click();
    await p.locator("[data-room-title]").waitFor();
    const id = await p.evaluate(() => JSON.parse(localStorage["sefer:chavruta"]).roomId);
    await q.goto(`${BASE}/about`);
    await q.evaluate(() => { localStorage["sefer:chavruta"] = JSON.stringify({ clientId: "bbbbbbbb1", follow: true, roomId: null, name: "שני" }); });
    await q.goto(`${BASE}/study/Genesis.1?room=${id}`, { waitUntil: "commit" });
    await q.locator("[data-room-title]").waitFor();
    await q.waitForTimeout(2500);
    await p.getByLabel("הודעה לחברותא").fill("שלום לשני");
    await p.keyboard.press("Enter");
    await q.getByText("שלום לשני").waitFor({ timeout: 5000 });
  } finally {
    await q.context().close();
  }
});
await check("דף מקורות: קישור קצר נפתח עם הטקסט", async (p) => {
  await p.goto(`${BASE}/sheet`);
  await p.evaluate(() => { localStorage["sefer:sheet"] = JSON.stringify({ title: "בדיקה", author: "", items: [{ id: "a", kind: "source", ref: "Genesis 1:3", heRef: "בראשית א׳:ג׳", html: "אבג" }] }); });
  await p.reload();
  await p.locator("[data-share-short]").click();
  const url = await p.getByLabel("קישור לשיתוף").inputValue();
  await p.goto(`${BASE}/about`);
  await p.goto(url);
  await p.getByText(/יְהִ/).first().waitFor({ timeout: 15000 });
});
await check("שאל באנגלית", async (p) => {
  await p.goto(`${BASE}/ask?q=${encodeURIComponent("What does Rashi say on Genesis 1:1?")}`);
  await p.getByText("רש״י על בראשית").first().waitFor({ timeout: 20000 });
});

await check("רשימת ההצעות אינה מוסתרת", async (p) => {
  for (const u of ["/", "/ask"]) {
    await p.goto(BASE + u);
    const skip = p.getByRole("button", { name: "דלג", exact: true });
    await skip.click({ timeout: 2000 }).catch(() => {});
    await p.locator("main [role=combobox]").first().click();
    await p.locator("[data-ask-menu]").waitFor();
    await p.waitForTimeout(400);
    const covered = await p.evaluate(() => {
      const box = document.querySelector("[data-ask-menu]").getBoundingClientRect();
      return [...document.querySelectorAll("[data-ask-menu] [role=option]")].filter((e) => {
        const r = e.getBoundingClientRect(), y = r.top + r.height / 2;
        return y < Math.min(box.bottom, innerHeight) && [0.2, 0.5, 0.8].some((f) => !e.contains(document.elementFromPoint(r.left + r.width * f, y)));
      }).length;
    });
    if (covered) throw new Error(`${u}: ${covered} הצעות מוסתרות`);
  }
});
await check("טלפון: פרק נפתח מראשו, וכפתור המפרשים גלוי ואינו מכוסה", async (p) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto(`${BASE}/study/Genesis.1`);
  const btn = p.locator("button.fixed[aria-haspopup=dialog]");
  await btn.waitFor();
  await p.waitForTimeout(1200);
  if (await p.evaluate(() => window.scrollY) > 60) throw new Error("הפרק לא נפתח מראשו");
  await btn.click({ trial: true });
  await p.goto(`${BASE}/study/Genesis.12.10`);
  await p.waitForFunction(() => window.scrollY > 600);
});

await check("ספרייה: כריכות, סינון לפי תחום ורשימה", async (p) => {
  await p.goto(`${BASE}/library`);
  await p.locator(".lb").nth(400).waitFor({ state: "attached" });
  await p.getByRole("group", { name: "סינון לפי תחום" }).getByRole("button", { name: "משנה", exact: true }).click();
  await p.waitForFunction(() => document.querySelectorAll("[data-book-link]").length === 63);
  await p.getByRole("button", { name: "רשימה", exact: true }).click();
  await p.waitForFunction(() => !document.querySelector("[data-book-link] .lb"));
});
await check("מאמרים על פסוק: בחירה בטופס", async (p) => {
  await p.goto(`${BASE}/sifrei/pasuk`);
  await p.locator("main select[name=b]").selectOption("dt");
  await p.locator("main [name=c]").fill("6");
  await p.locator("main [name=v]").fill("4");
  await p.locator("main form button").click();
  await p.getByRole("heading", { level: 1, name: /דברים ו/ }).waitFor();
});

await check("דף השבוע: עליות, סימון, הדפסה, כרטיס ופיד", async (p) => {
  await p.goto(`${BASE}/week`);
  const week = await p.locator("[data-week]").count();
  if (!week) await p.getByRole("link", { name: "בחירת פרשה לפי ספר" }).waitFor(); // שבת של חג
  else {
    const box = p.getByRole("checkbox", { name: "ראשון, תרגום" }).first();
    await p.waitForTimeout(600); // עד שהדף פעיל
    await box.check();
    await p.getByText("סימנתם 1 מתוך 21 קריאות").first().waitFor();
    await p.reload();
    await p.getByText("סימנתם 1 מתוך 21 קריאות").first().waitFor();
    const [dl] = await Promise.all([p.waitForEvent("download"), p.locator("[data-week-card]").first().click()]);
    if (!/^shabbat-shalom-/.test(dl.suggestedFilename())) throw new Error(dl.suggestedFilename());
    await p.emulateMedia({ media: "print" });
    if (!(await p.locator(".wk-print").isVisible()) || (await p.locator("[data-week]").first().isVisible())) throw new Error("ההדפסה");
  }
  const feed = await p.request.get(`${BASE}/week/feed.xml`);
  if (!feed.ok() || !(await feed.text()).includes("<rss")) throw new Error("הפיד");
});
await check("טלפון: סרגל תחתון בדפי בחירה בלבד", async (p) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto(`${BASE}/`);
  if ((await p.locator("[data-doors] li a").count()) !== 6 || await p.locator("[role=dialog]:visible").count()) throw new Error("בחירה בדף הבית בלי חלון חוסם");
  await p.locator("[data-tabbar]").getByRole("link", { name: "סידור" }).click();
  await p.waitForURL(/\/siddur$/);
  if ((await p.locator("[data-tabbar] a[aria-current]").innerText()).trim() !== "סידור") throw new Error("סימון הלשונית");
  await p.goto(`${BASE}/study/Genesis.1`);
  if (await p.locator("[data-tabbar]").count()) throw new Error("הסרגל מופיע במסך הלימוד");
});
await check("כריכות אמיתיות: ספרייה, תצוגה מלאה, קיר וטפט", async (p) => {
  await p.goto(`${BASE}/book/Genesis`);
  await p.waitForFunction(() => document.querySelector("[data-cover-zoom] img")?.naturalWidth >= 200);
  await p.locator("[data-cover-zoom]").click();
  await p.waitForFunction(() => document.querySelector("dialog[open] img")?.naturalWidth === 720);
  await p.keyboard.press("Escape");
  await p.goto(`${BASE}/book/Mishnah_Berakhot`);
  await p.waitForFunction(() => document.querySelector(".lb-art img")?.naturalWidth >= 200 && document.querySelector(".lb-foot b")?.textContent === "מסכת ברכות");
  await p.goto(`${BASE}/library/covers`);
  await p.waitForFunction(() => document.querySelectorAll(".cw li").length === 141);
  await p.getByRole("button", { name: "פרשות השבוע", exact: true }).click();
  await p.locator(".cw button").nth(1).click();
  await p.locator('dialog[open] img[alt="כריכת נח"]').waitFor();
  await p.keyboard.press("ArrowLeft");
  await p.locator('dialog[open] img[alt="כריכת לך לך"]').waitFor();
  const [dl] = await Promise.all([p.waitForEvent("download"), p.locator("dialog[open]").getByRole("button", { name: "טפט לטלפון" }).click()]);
  if (!/wallpaper\.jpg$/.test(dl.suggestedFilename())) throw new Error(dl.suggestedFilename());
});
await check("הגנות: כותרות, בקשה מאתר אחר, גוף גדול", async (p) => {
  const r = await p.request.get(`${BASE}/`);
  const h = r.headers();
  for (const k of ["content-security-policy", "strict-transport-security", "cross-origin-opener-policy", "x-content-type-options", "x-frame-options"]) if (!h[k]) throw new Error(`חסרה הכותרת ${k}`);
  const x = await p.request.post(`${BASE}/api/lashon`, { headers: { origin: "https://example.com", "sec-fetch-site": "cross-site" }, data: { text: "שלום" } });
  if (x.status() !== 403) throw new Error(`בקשה מאתר אחר: ${x.status()}`);
  const ok = await p.request.post(`${BASE}/api/lashon`, { headers: { "sec-fetch-site": "same-origin" }, data: { text: "שלום" } });
  if (!ok.ok()) throw new Error(`בקשה מהאתר: ${ok.status()}`);
  const big = await p.request.post(`${BASE}/api/reports`, { data: { text: "א".repeat(200000) } });
  if (big.status() !== 400) throw new Error(`גוף גדול: ${big.status()}`);
  const a = await p.request.get(`${BASE}/admin`);
  if (!/no-store/.test(a.headers()["cache-control"] ?? "")) throw new Error("דף הניהול נשמר במטמון");
});

await check("עלון: בחירת גיל ופרשה, שם והדפסה", async (p) => {
  await p.goto(`${BASE}/alon?g=4-6&p=noach`);
  await p.getByLabel("בית הכנסת, הכיתה או המשפחה").fill("כיתה א");
  await p.locator("[data-al-place]", { hasText: "כיתה א" }).first().waitFor();
  await p.locator('[data-age="adults"]').click();
  await p.locator('[data-alon="adults"]').waitFor();
  await p.locator("#alon select").selectOption("yitro");
  await p.waitForURL(/p=yitro/);
  await p.locator(".al-title", { hasText: "יתרו" }).first().waitFor();
  await p.locator("[data-al-place]", { hasText: "כיתה א" }).first().waitFor();
  const pdf = await p.pdf({ preferCSSPageSize: true });
  const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length;
  if (pdf.length < 60_000) throw new Error("העלון מודפס ריק");
  if (pages !== 2) throw new Error(`העלון מודפס על ${pages} עמודים`);
});
await check("תנא דבי אליהו: הלכה וסיפור בתוך השחרית", async (p) => {
  await p.goto(`${BASE}/siddur/weekday-shacharit`);
  const d = p.locator("[data-tana]").first();
  await d.locator("summary").click();
  const s = d.locator("[data-td-story]");
  const a = await s.getAttribute("data-td-story");
  await d.getByRole("button", { name: "הגרלת סיפור אחר" }).click();
  if ((await s.getAttribute("data-td-story")) === a) throw new Error("ההגרלה החזירה אותו סיפור");
});
await check("סיפור והלכה, הגרלה ושערים", async (p) => {
  await p.goto(`${BASE}/stories/random?not=avner`);
  await p.locator("[data-story]").waitFor();
  await p.goto(`${BASE}/gates/kings`);
  if ((await p.locator("[data-gate] li blockquote").count()) !== 42) throw new Error("חסרים מלכים");
});
await check("תלמידים: חידון ופסוק בעל פה", async (p) => {
  await p.goto(`${BASE}/learn`);
  await p.locator("[data-chidon-start]").click();
  for (let i = 0; i < 10; i++) { await p.locator('[data-opt="1"]').click(); await p.locator("[data-chidon-next]").click(); }
  await p.getByText("10 מתוך 10").first().waitFor();
  await p.locator("[data-hide]").click();
  if (!(await p.locator("[data-byheart] p button").count())) throw new Error("לא הוסתרו מילים");
});
await check("מורים: דף עבודה ותשובות", async (p) => {
  await p.goto(`${BASE}/teach?b=Genesis&c=37`);
  await p.locator("[data-worksheet-key]").waitFor();
  if ((await p.locator("[data-worksheet] ol").first().locator("li").count()) !== 5) throw new Error("חסרים פסוקים להשלמה");
});
await check("ילדים: סיפור מצויר, חג ומשחק קבוצות", async (p) => {
  await p.goto(`${BASE}/kids`);
  if ((await p.locator(".kid-grid a").count()) !== 65) throw new Error("חסרים סיפורים");
  await p.goto(`${BASE}/kids/chanukah`);
  await p.locator("[data-kid] summary").first().click();
  await p.goto(`${BASE}/alon?g=adults&p=purim`);
  await p.locator(".al-title", { hasText: "פורים" }).first().waitFor();
  await p.goto(`${BASE}/teach/game`);
  await p.locator("[data-chidon-start]").click();
  for (let i = 0; i < 10; i++) { await p.locator(`[data-opt="${i % 2 ? 0 : 1}"]`).first().click(); await p.locator("[data-chidon-next]").click(); }
  await p.getByText("ניצחה קבוצה א").waitFor();
});

await check("מערך שיעור, מצגת, יוחסין ובר מצווה", async (p) => {
  await p.goto(`${BASE}/stories/avner/lesson`);
  await p.locator("[data-len='90']").click();
  const mins = await p.locator("[data-min]").evaluateAll((l) => l.reduce((a, x) => a + Number(x.dataset.min), 0));
  if (mins !== 90) throw new Error(`הדקות מסתכמות ב-${mins}`);
  await p.goto(`${BASE}/stories/avner/slides`);
  for (let i = 0; i < 40 && !(await p.locator("[data-reveal]").count()); i++) await p.keyboard.press("ArrowLeft");
  await p.keyboard.press("ArrowLeft");
  if (await p.locator("[data-reveal]").count()) throw new Error("התשובה לא נחשפה");
  await p.goto(`${BASE}/families`);
  if ((await p.locator(".fam-p").count()) < 100) throw new Error("חסרים שמות באילנות");
  await p.goto(`${BASE}/bar-mitzvah`);
  await p.locator("[data-bm-date]").fill("2014-03-10");
  await p.locator("[data-bm-parasha]", { hasText: "ויקרא" }).waitFor();
});

await check("שבת, חגים, מבחן ולוח שנה", async (p) => {
  await p.goto(`${BASE}/shabbat`);
  if (!/\d\d:\d\d/.test(await p.locator("[data-shabbat-times]").innerText())) throw new Error("אין זמנים");
  await p.goto(`${BASE}/holidays`);
  if ((await p.locator(".hol-list a").count()) !== 11) throw new Error("חסרים חגים");
  await p.goto(`${BASE}/teach/exam?b=1`);
  if ((await p.locator("[data-exam] .ex-o").count()) !== 10 || (await p.locator("[data-exam] .ex-o span").count()) !== 40) throw new Error("חסרות תשובות במבחן");
  await p.goto(`${BASE}/teach/year`);
  if ((await p.locator("[data-year] tbody tr").count()) < 58) throw new Error("הלוח חסר");
});

await check("ציר הזמן, עומר, צומות ותהילים לפי שם", async (p) => {
  await p.goto(`${BASE}/timeline`);
  if ((await p.locator(".tl li").count()) < 30) throw new Error("ציר הזמן חסר");
  await p.goto(`${BASE}/omer`);
  if ((await p.locator("[data-omer] li").count()) !== 49) throw new Error("חסרים ימים בעומר");
  await p.goto(`${BASE}/holidays/fasts`);
  if ((await p.locator("[data-fasts] > li").count()) !== 5) throw new Error("חסר צום");
  await p.goto(`${BASE}/tehillim`);
  await p.getByLabel("לעילוי נשמה").check();
  await p.locator("[data-name]").fill("רם");
  if ((await p.locator("[data-psalm] .text-source p").count()) !== 48) throw new Error("מספר הפסוקים שגוי");
});

await check("תרי״ג, דבר תורה, הילולות ודף לשולחן", async (p) => {
  await p.goto(`${BASE}/mitzvot`);
  await p.locator("[data-mq]").fill("שופר");
  await p.waitForFunction(() => { const n = document.querySelectorAll("[data-mitzvot] li").length; return n > 0 && n < 10; });
  await p.goto(`${BASE}/dvar`);
  if (!(await p.locator("[data-talks] li").count())) throw new Error("אין מאמרים לפרשה");
  await p.goto(`${BASE}/hilulot`);
  if ((await p.locator("[data-hilulot] li").count()) !== 37) throw new Error("חסרות הילולות");
  await p.goto(`${BASE}/shabbat/table`);
  if ((await p.locator("[data-table] section").count()) !== 3) throw new Error("חסרה סעודה");
});

await check("לימוד לכל זמן, הורים וילדים ולוח קיר", async (p) => {
  await p.goto(`${BASE}/daily`);
  if ((await p.locator("[data-slot]").count()) !== 3) throw new Error("חסר זמן ביום");
  await p.goto(`${BASE}/family`);
  if ((await p.locator("[data-family] > li").count()) !== 4) throw new Error("חסר שלב");
  await p.goto(`${BASE}/board?c=haifa`);
  if (!(await p.locator("[data-board]").innerText()).includes("חיפה")) throw new Error("העיר לא נבחרה");
});

await check("ארון ההלכה, מחברת ואנציקלופדיה", async (p) => {
  await p.goto(`${BASE}/shulchan-arukh`);
  await p.locator("[data-saq]").fill("משכורת");
  await p.getByRole("button", { name: /שכירות פועלים/ }).click();
  await p.getByLabel("למדתי סימן של״א").check();
  await p.goto(`${BASE}/notebook`);
  await p.getByLabel("מה למדנו").fill("בראשית פרק א׳");
  await p.getByRole("button", { name: "שמירה" }).click();
  await p.reload();
  await p.locator("[data-notes] li").first().waitFor();
  await p.goto(`${BASE}/topics`);
  await p.locator("[data-tq]").fill("אורחים");
  await p.waitForFunction(() => { const n = document.querySelectorAll("[data-topics] li").length; return n > 0 && n < 30; });
});

await check("חוברת, לימוד קריאה, סיום משותף והטמעה", async (p) => {
  await p.goto(`${BASE}/booklet?b=hagim`);
  if ((await p.locator("[data-booklet] section").count()) !== 11) throw new Error("חסר חג בחוברת");
  await p.goto(`${BASE}/read`);
  await p.getByRole("button", { name: /מילים של שלוש/ }).click();
  if ((await p.locator("[data-tiles] li").count()) !== 20) throw new Error("חסרות מילים");
  await p.goto(`${BASE}/siyum-together`);
  await p.locator("[data-names]").fill("דוד\nרות\nיעל");
  await p.getByText("פרקים נ״א עד ק׳").waitFor();
  const r = await p.goto(`${BASE}/embed/day?show=story`);
  if (r.status() !== 200) throw new Error("ההטמעה לא עובדת");
});

await check("עלון אישי, מילון, הכנה למבחן וחבילות בלי רשת", async (p) => {
  await p.goto(`${BASE}/alon/mine`);
  await p.locator("[data-my-name]").fill("קהילת הבדיקה");
  await p.locator("[data-my-alon]").getByText("קהילת הבדיקה").waitFor();
  await p.goto(`${BASE}/words`);
  if ((await p.locator("[data-words] li").count()) !== 69) throw new Error("חסרות מילים במילון");
  await p.getByRole("button", { name: "כרטיסיות" }).click();
  await p.locator("[data-card]").waitFor();
  await p.goto(`${BASE}/teach/practice`);
  const d = new Date(Date.now() + 9 * 864e5).toISOString().slice(0, 10);
  await p.locator("[data-exam-day]").fill(d);
  await p.locator("[data-plan] li").first().waitFor();
  await p.goto(`${BASE}/offline`);
  await p.locator("[data-packs] li").first().getByRole("button").click();
  await p.getByText("סידור ליום חול: הכול שמור במכשיר.").waitFor({ timeout: 90000 });
});

await check("תנ״ך לפי ספר ופרק, וחומש לפי פרשה ולפי פרק", async (p) => {
  await p.goto(`${BASE}/tanakh`);
  await p.locator("[data-tanakh][data-live]").waitFor();
  if ((await p.locator("[data-chapters] a").count()) !== 50 || (await p.locator("[data-parashot] a").count()) !== 12) throw new Error("חסרים פרקים או פרשות בבראשית");
  await p.getByRole("button", { name: "ישעיהו", exact: true }).click();
  await p.locator('[data-picked="is"]').waitFor();
  if ((await p.locator("[data-chapters] a").count()) !== 66) throw new Error("חסרים פרקים בישעיהו");
  await p.getByRole("button", { name: "מאמרי העיון" }).click();
  await p.locator('[data-chapters] a[href="/sifrei/is/40"]').waitFor();
  await p.goto(`${BASE}/sifrei/gn`);
  await p.locator("[data-by-tabs]").getByRole("button", { name: "לפי פרק" }).click();
  if ((await p.locator("[data-chapter-rows] li:visible").count()) !== 50) throw new Error("חסרים פרקים בחומש");
  await p.goto(`${BASE}/sifrei/gn/6`);
  if ((await p.locator("[data-by] a").count()) !== 2) throw new Error("פרק ו׳ נמצא בשתי פרשות");
});

await check("חק לישראל, בוחן בשער, מעקב מצוות ובינגו", async (p) => {
  await p.goto(`${BASE}/chok?p=vayetze&d=1`);
  if ((await p.locator("[data-part]").count()) !== 4) throw new Error("חסרים חלקים בחק");
  await p.locator('[data-part="torah"]').getByRole("checkbox").check();
  await p.locator("[data-chok-state]").getByText("למדתם 1 מתוך 4").waitFor();
  await p.reload();
  await p.locator("[data-chok-state]").getByText("למדתם 1 מתוך 4").waitFor();
  await p.goto(`${BASE}/gates/kings`);
  const z = p.locator("[data-pick-quiz]");
  await z.getByRole("button", { name: "התחלה" }).click();
  await z.locator("li button").first().click();
  await z.getByRole("button", { name: "לשאלה הבאה" }).waitFor();
  await p.goto(`${BASE}/mitzvot`);
  await p.locator("[data-mitzvot]").getByRole("checkbox").first().check();
  await p.locator("[data-known]").getByText("למדתם 1").waitFor();
  await p.goto(`${BASE}/teach/bingo`);
  if ((await p.locator("[data-bingo] ul.grid").count()) !== 6) throw new Error("חסרים לוחות");
});

await check("ממיר מידות, מבחן עם שעון ורשימת הכנות", async (p) => {
  await p.goto(`${BASE}/gates/measures`);
  await p.locator("[data-measure] input").fill("10");
  await p.locator("[data-measure]").getByText("4.8 מטר").waitFor();
  await p.goto(`${BASE}/teach/practice`);
  await p.locator("[data-pick-quiz]").getByRole("button", { name: "התחלה" }).click();
  await p.locator("[data-left]").getByText(/9:5\d/).waitFor();
  await p.goto(`${BASE}/shabbat`);
  await p.locator("[data-checklist]").getByRole("checkbox").first().check();
  await p.reload();
  await p.locator("[data-checklist]").getByText("סומנו 1 מתוך 10").waitFor();
});

await check("שפות, מפות, חכמים, אזכרה ותעודות", async (p) => {
  await p.goto(`${BASE}/world/fr`);
  await p.locator('main[lang="fr"][dir="ltr"] [data-world-all] li').nth(53).waitFor();
  await p.goto(`${BASE}/maps/exodus`);
  await p.locator(".mj-stop").nth(5).click();
  await p.locator("#p6[data-on]").waitFor();
  await p.goto(`${BASE}/sages`);
  await p.locator("[data-sages] input").fill("בני ברק");
  await p.locator("[data-sages] h3").getByText("רבי עקיבא").waitFor();
  await p.goto(`${BASE}/remembrance`);
  await p.locator("[data-name]").fill("אברהם בן שרה");
  await p.locator("[data-died]").fill("2020-01-01");
  await p.locator("[data-yahrzeit] li").nth(4).waitFor();
  await p.locator("[data-remember]").getByText("אברהם בן שרה").first().waitFor();
  await p.goto(`${BASE}/teach/certificate`);
  await p.locator("[data-names]").fill("דוד\nשרה\nיוסף");
  await p.locator("[data-certs] article").nth(2).waitFor();
});

await browser.close();
for (const [ok, name, ms] of results) console.log(`${ok ? "✓" : "✗"} ${name} (${ms}ms)`);
const failed = results.filter((r) => !r[0]).length;
console.log(failed ? `\n${failed} נכשלו מתוך ${results.length}` : `\nכל ${results.length} הבדיקות עברו`);
process.exit(failed ? 1 : 0);
