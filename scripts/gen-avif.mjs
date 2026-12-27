// גרסת AVIF לכל ציור וכריכה (קטנה יותר באותה איכות), ותמונה זעירה לכל כריכה שמוצגת מטושטשת עד הטעינה.
// הרצה: node scripts/gen-avif.mjs   (מדלג על קובץ שכבר עדכני)
import { existsSync, readdirSync, statSync, writeFileSync } from "node:fs";
import sharp from "sharp";
const jobs = ["scenes", "covers"].flatMap((d) => readdirSync(`public/${d}`).filter((f) => f.endsWith(".webp")).map((f) => `public/${d}/${f}`));
let i = 0, before = 0, after = 0;
const run = async () => { while (i < jobs.length) { const f = jobs[i++], o = f.replace(/webp$/, "avif"); if (!existsSync(o) || statSync(o).mtimeMs < statSync(f).mtimeMs) await sharp(f).avif({ quality: 52, effort: 4 }).toFile(o); before += statSync(f).size; after += statSync(o).size; } };
await Promise.all([1, 2, 3].map(run));
const blur = {};
for (const f of readdirSync("public/covers").filter((x) => x.endsWith("-s.webp")).sort()) blur[f.replace("-s.webp", "")] = (await sharp(`public/covers/${f}`).resize(9, 13, { fit: "fill" }).webp({ quality: 40 }).toBuffer()).toString("base64");
writeFileSync("src/data/cover-blur.json", JSON.stringify(blur));
console.log(`${jobs.length} תמונות, ${(before / 1e6).toFixed(1)} מ״ב → ${(after / 1e6).toFixed(1)} מ״ב; ${Object.keys(blur).length} טשטושים`);
