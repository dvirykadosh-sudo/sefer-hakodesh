/** מיקרוגרפיה: ציור שכולו אותיות של פרק אחד, לפי הסדר, ימין לשמאל. הרצה: npx tsx --conditions=react-server scripts/gen-micro.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { ATLAS } from "../src/data/atlas-art";
import { ART } from "../src/data/kid-art";
import { MICRO } from "../src/data/micro";
import { softName } from "../src/lib/puzzles";
import { localBook, plainText } from "../src/lib/tanakh-local";

const COLS = 92, CW = 10, RH = 13.4, ROWS = Math.round((COLS * CW) / RH);
async function main() {
  mkdirSync("public/micro", { recursive: true });
  for (const m of MICRO) {
    const art = ART[m.art] ?? ATLAS[m.art], [b, c, a = "1", z = "999"] = m.ref.split(".");
    const text = localBook(b.replace(/_/g, " "))![+c - 1].slice(+a - 1, +z).map((v) => softName(plainText(v)).replace(/[־׀]/g, " ").replace(/\{[פס]\}/g, "").replace(/[^א-ת ]/g, "").replace(/\s+/g, " ").trim()).join(" ") + " ";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${COLS * 4}" height="${ROWS * 4}" preserveAspectRatio="none"><g stroke="#3a2b1d" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${art}</g></svg>`;
    const { data } = await sharp(Buffer.from(svg)).resize(COLS, ROWS, { fit: "fill" }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let i = 0, n = 0; const rows: string[] = [];
    for (let y = 0; y < ROWS; y++) {
      const runs: { f: string; x: number[]; t: string }[] = [];
      for (let x = COLS - 1; x >= 0; x--) {
        const k = (y * COLS + x) * 4;
        if (data[k + 3] < 110) continue;
        const ch = text[i++ % text.length];
        if (ch === " ") continue;
        const lum = (data[k] * 3 + data[k + 1] * 6 + data[k + 2]) / 10, dim = lum > 190 ? 0.5 : lum > 140 ? 0.66 : 0.9;
        const f = "#" + [0, 1, 2].map((q) => (Math.round((data[k + q] * dim) / 24) * 24).toString(16).padStart(2, "0")).join("").slice(0, 6);
        const last = runs.at(-1); n++;
        if (last?.f === f) { last.x.push(x * CW + CW / 2); last.t += ch; } else runs.push({ f, x: [x * CW + CW / 2], t: ch });
      }
      if (runs.length) rows.push(`<text y="${((y + 0.8) * RH).toFixed(1)}">${runs.map((r) => [...r.t].map((q, j) => `<tspan x="${r.x[j]}"${j ? "" : ""} fill="${r.f}">${q}</tspan>`).join("")).join("")}</text>`);
    }
    const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -40 ${COLS * CW + 80} ${Math.round(ROWS * RH) + 80}"><rect x="-40" y="-40" width="100%" height="100%" fill="#fbf5e6"/><g font-family="'Frank Ruehl CLM','David','Noto Serif Hebrew','Times New Roman',serif" font-weight="700" font-size="17" text-anchor="middle">${rows.join("")}</g></svg>`;
    // קו וקטורי כבד מדי לטלפון: שומרים תמונה חדה, גדולה וקטנה
    await sharp(Buffer.from(out), { density: 150 }).resize(1800).webp({ quality: 86 }).toFile(`public/micro/${m.id}.webp`);
    await sharp(Buffer.from(out), { density: 90 }).resize(700).webp({ quality: 80 }).toFile(`public/micro/${m.id}-s.webp`);
    console.log(m.id, n, "אותיות", Math.floor(i / text.length), "פעמים");
  }
  writeFileSync("public/micro/README.txt", "נוצר ב-scripts/gen-micro.ts\n");
}
void main();
