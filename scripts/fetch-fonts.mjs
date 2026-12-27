// מוריד (בלי שלמה סת״ם, שנשמר ידנית) את גופני האתר (רישיון OFL) מ-Google Fonts אל public/fonts, וכותב src/app/fonts.css. הרצה חד-פעמית: node scripts/fetch-fonts.mjs
import fs from "node:fs";
const URL_ = "https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@400;500;700;900&family=IBM+Plex+Sans+Hebrew:wght@400;500;600;700&family=Heebo:wght@300;400;500;600;700&family=Noto+Rashi+Hebrew:wght@400;600&family=Noto+Serif+Hebrew:wght@400;600;700&family=David+Libre:wght@400;500;700&family=Fredoka:wght@400;500;600;700&family=Gveret+Levin&display=swap";
const css = await (await fetch(URL_, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36" } })).text();
const files = new Map();
const faces = new Map();
for (const m of css.matchAll(/\/\* ([\w-]+) \*\/\s*@font-face \{([^}]+)\}/g)) {
  if (!["hebrew", "latin"].includes(m[1])) continue;
  const g = (k) => m[2].match(new RegExp(`${k}: ([^;]+);`))?.[1];
  const url = m[2].match(/url\((https:[^)]+)\)/)[1];
  const fam = g("font-family").replace(/'/g, "");
  if (!files.has(url)) files.set(url, `${fam.toLowerCase().replace(/ /g, "-")}-${m[1]}-${g("font-weight")}.woff2`);
  const f = faces.get(url) ?? { fam, w: [], range: g("unicode-range") };
  f.w.push(Number(g("font-weight")));
  faces.set(url, f);
}
let out = "/* נוצר ב-scripts/fetch-fonts.mjs. גופנים ברישיון OFL */\n";
for (const [url, name] of files) {
  fs.writeFileSync(`public/fonts/${name}`, Buffer.from(await (await fetch(url)).arrayBuffer()));
  const f = faces.get(url);
  const w = f.w.length > 1 ? `${Math.min(...f.w)} ${Math.max(...f.w)}` : f.w[0];
  out += `@font-face { font-family: "${f.fam}"; font-style: normal; font-weight: ${w}; font-display: swap; src: url("/fonts/${name}") format("woff2"); unicode-range: ${f.range}; }\n`;
}
fs.writeFileSync("src/app/fonts.css", out); // גופן הסת״ם (public/fonts/shlomo-stam.ttf) מוגדר ב-stam.css
console.log(files.size, "קבצים");
