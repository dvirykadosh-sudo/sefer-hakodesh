// תצוגות הדפים המודפסים לדף המורים: public/teach/*.webp. דורש שרת פועל ב-BASE_URL
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url), { chromium } = require("playwright"), sharp = require("sharp");
const base = process.env.BASE_URL ?? "http://localhost:3100", b = await chromium.launch({ channel: process.env.PW_CHANNEL });
mkdirSync("public/teach", { recursive: true });
const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
for (const k of ["poster", "arrow", "table", "words", "memory", "folds", "mishkan", "flags", "summer", "midda", "greeting"]) {
  await p.goto(`${base}/teach/print/${k}?p=noach`); await p.addStyleTag({ content: "body header { display: none !important }" }); await p.waitForTimeout(700);
  await sharp(await p.locator(".tp").first().screenshot()).resize(424, 600, { fit: "cover", position: "top" }).webp({ quality: 80 }).toFile(`public/teach/${k}.webp`);
}
for (const k of ["pocket", "bayit", "esek", "chatan", "neshama"]) {
  await p.goto(`${base}/print/${k}`); await p.addStyleTag({ content: "body header { display: none !important }" }); await p.waitForTimeout(700);
  await sharp(await p.locator(".tp").first().screenshot()).resize(424, 600, { fit: k === "pocket" ? "contain" : "cover", position: "top", background: "#e9e2d0" }).webp({ quality: 80 }).toFile(`public/teach/h-${k}.webp`);
}
for (const [k, u] of [["slides", "/teach/slides/noach"], ["score", "/teach/score"], ["race", "/teach/race"], ["board", "/teach/board"]]) {
  await p.goto(base + u); await p.addStyleTag({ content: "body header { display: none !important }" }); await p.waitForTimeout(900);
  const el = p.locator({ slides: "[data-slides]", score: "[data-score]", race: "[data-race]", board: "[data-class-board]" }[k]).first();
  await sharp(await el.screenshot()).resize(640, 400, { fit: "cover", position: "top" }).webp({ quality: 80 }).toFile(`public/teach/${k}.webp`);
}
await b.close();
