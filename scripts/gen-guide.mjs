// מצלם את תמונות המדריך (public/guide/*.webp) משרת רץ.
// BASE_URL=http://localhost:3100 PW_CHANNEL=chrome node scripts/gen-guide.mjs
import { createRequire } from "node:module";
import sharp from "sharp";

const { chromium } = createRequire(import.meta.url)("playwright");
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const PAGES = { study: "/study/Genesis.1.1", ask: `/ask?q=${encodeURIComponent("מה אומר רש״י על בראשית א א")}`, disputes: "/disputes", siddur: "/siddur/weekday-shacharit", sifrei: "/sifrei", sheet: "/sheet" };
const SHEET = { title: "אור וחושך", author: "", items: [{ id: "a", kind: "source", ref: "Genesis 1:3", heRef: "בראשית א׳:ג׳", html: "וַיֹּ֥אמֶר אֱלֹהִ֖ים יְהִ֣י א֑וֹר וַֽיְהִי־אֽוֹר׃" }, { id: "b", kind: "text", title: "שאלה לדיון", html: "מה היה האור הזה, אם המאורות נבראו ביום הרביעי?" }] };
const b = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
await ctx.addInitScript((s) => { localStorage.setItem("sefer:onboarded", "true"); localStorage.setItem("sefer:sheet", JSON.stringify(s)); }, SHEET);
await Promise.all(Object.entries(PAGES).map(async ([id, path]) => {
  const p = await ctx.newPage();
  await p.goto(BASE + path, { waitUntil: "load" });
  await p.waitForTimeout(id === "ask" || id === "study" ? 9000 : 2500);
  await p.keyboard.press("Escape");
  if (id === "disputes") await p.evaluate(() => scrollTo(0, 420));
  await p.waitForTimeout(400);
  await sharp(await p.screenshot()).webp({ quality: 80 }).toFile(`public/guide/${id}.webp`);
}));
await b.close();
