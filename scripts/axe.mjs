// בדיקת נגישות אוטומטית (axe-core) לדפים הראשיים, ולחלונות פתוחים, בכל ערכות הצבעים ובניגודיות גבוהה.
// הרצה מול שרת רץ:  BASE_URL=http://localhost:3100 node scripts/axe.mjs
// דורש playwright ו-axe-core (לא חלק מהתלויות; ב-CI מותקנים עם --no-save). AXE_PATH: קובץ axe.min.js מקומי.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const axeSrc = readFileSync(process.env.AXE_PATH ?? require.resolve("axe-core/axe.min.js"), "utf8");
const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
// CI=1: בלי דפים שתלויים ב-Sefaria
const local = ["/", "/start", "/week", "/alon?g=4-6&p=noach", "/alon?g=9-12&p=noach", "/alon?g=adults&p=noach", "/stories", "/stories/avner", "/gates", "/gates/verses", "/teach?b=Genesis&c=37", "/learn", "/play", "/easy", "/bracha", "/wall", "/wall/shas", "/sayings", "/questions", "/choshen", "/gallery", "/card", "/display", "/year", "/holidays/pesach", "/holidays/sukkot", "/holidays/rosh-hashana", "/kids", "/kids/chanukah", "/families", "/world/en", "/world/ru", "/maps", "/maps/exodus", "/maps/tribes", "/sages", "/teamim", "/remembrance", "/teach/certificate", "/gates/melachot", "/gates/mishkan/color", "/timeline", "/chok", "/teach/bingo", "/words", "/cycles", "/teach/practice", "/alon/mine", "/booklet", "/read", "/siyum-together", "/partners", "/gates/chain", "/shulchan-arukh", "/notebook", "/topics", "/trust", "/gates/amidah", "/daily", "/family", "/board", "/gates/faq", "/mitzvot", "/dvar", "/hilulot", "/shabbat/table", "/gates/customs", "/omer", "/tehillim", "/holidays/fasts", "/gates/gemara", "/gates/prophets", "/shabbat", "/holidays", "/holidays/pesach", "/teach/exam", "/teach/year", "/bar-mitzvah", "/stories/avner/lesson", "/stories/avner/slides", "/gates/seder", "/gates/blessings", "/teach/game", "/gates/melachot", "/gates/rashi", "/alon?g=12-16&p=purim", "/sifrei/gn/vayechi", "/library/covers", "/library", "/disputes", "/plans", "/me", "/sheet", "/settings", "/tools", "/help", "/guide", "/about", "/siddur", "/siddur/weekday-shacharit", "/machzor", "/machzor/selichot", "/machzor/selichot/seder", "/texts/chafetz-chaim", "/compass", "/sifrei", "/sifrei/pdf", "/halacha", "/texts/sifra", "/dictionary", "/offline", "/credits", "/components"];
const live = ["/study/Genesis.1", "/texts/sifra/1", "/commentators", "/commentators/Rashi", "/screen/Genesis.1", "/compare/Genesis.1"];
const paths = process.argv.slice(2).length ? process.argv.slice(2) : process.env.CI ? local : [...local, ...live];
const themes = ["night", "day", "sepia", "contrast"];

/** פעולות שפותחות חלונות, ואחריהן בודקים שוב */
const OPEN = {
  "/": [["Ctrl+K", (p) => p.keyboard.press("Control+k")], ["קיצורי מקלדת", (p) => p.keyboard.press("?")]],
  "/components": [["חלון", (p) => p.locator("[data-demo-dialog]").click({ timeout: 3000 })]],
  "/study/Genesis.1": [["תפריט עוד", (p) => p.locator("[data-study-more] summary, [data-study-more] button, summary[data-study-more]").first().click({ timeout: 5000 })]],
};

const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
let bad = 0, runs = 0;
const jobs = paths.flatMap((path) => themes.map((theme, i) => ({ path, theme, width: i % 2 ? 390 : 1280 })));
async function worker() {
  for (let j; (j = jobs.shift()); ) {
    const ctx = await browser.newContext({ viewport: { width: j.width, height: 850 }, reducedMotion: "reduce", bypassCSP: true });
    // הערכה נקבעת לפני הטעינה, כדי שלא יימדד צבע באמצע מעבר
    await ctx.addInitScript((t) => { localStorage.setItem("sefer:theme", t); localStorage.setItem("sefer:onboarded", "true"); }, j.theme === "contrast" ? "night" : j.theme);
    const page = await ctx.newPage();
    const where = `${j.path} [${j.theme}, ${j.width}]`;
    try {
      await page.goto(BASE + j.path, { waitUntil: "load", timeout: 45_000 });
      await page.waitForTimeout(600);
      const set = () => page.evaluate((t) => {
        const h = document.documentElement;
        h.setAttribute("data-theme", t === "contrast" ? "night" : t);
        h.classList.toggle("aaa-contrast", t === "contrast");
      }, j.theme);
      const scan = async (label) => {
        await set();
        await page.waitForTimeout(200);
        await page.evaluate((s) => { if (!window.axe) (0, eval)(s); }, axeSrc);
        const v = await page.evaluate(() => window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] }).then((r) => r.violations.map((x) => `${x.id} (${x.nodes.length}): ${x.nodes[0].target.join(" ")} ${(x.nodes[0].any[0]?.message ?? "").slice(0, 140)}`)));
        const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (over > 1) v.push(`גלישה לרוחב: ${over}px`);
        runs++;
        for (const x of v) { bad++; console.error(`✗ ${where}${label}: ${x}`); }
      };
      await scan("");
      if (j.width === 1280) for (const [name, act] of OPEN[j.path] ?? []) {
        try { await act(page); } catch { bad++; console.error(`✗ ${where}: החלון "${name}" לא נפתח`); continue; }
        await page.waitForTimeout(400);
        await scan(` + ${name}`);
        await page.keyboard.press("Escape");
      }
    } catch (e) {
      bad++;
      console.error(`✗ ${where}: ${e.message.split("\n")[0]}`);
    } finally {
      await ctx.close();
    }
  }
}
await Promise.all([worker(), worker(), worker(), worker()]);
await browser.close();
console.log(`${runs} בדיקות נגישות, ${bad} ממצאים`);
process.exit(bad ? 1 : 0);
