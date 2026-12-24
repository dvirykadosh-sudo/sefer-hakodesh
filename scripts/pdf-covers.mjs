// מחליף את עמוד הכריכה בקובצי ה-PDF של הפרשות בכריכה המצוירת, בלי לגעת בשאר העמודים.
// הרצה: node scripts/pdf-covers.mjs   (צריך את הציורים ב-art/parashot). אפשר להריץ שוב אחרי החלפת כריכה.
import fs from "node:fs";
import zlib from "node:zlib";
import sharp from "sharp";

const pdfs = JSON.parse(fs.readFileSync("content/library/pdfs.json", "utf8"));
let done = 0;
for (const [key, name] of Object.entries(pdfs.parashot)) {
  const id = key.split("/")[1];
  const art = `art/parashot/${id}.jpg`;
  const file = `public/pdf/${name}.pdf`;
  if (!fs.existsSync(art) || !fs.existsSync(file)) throw new Error(`חסר ${art} או ${file}`);
  const buf = fs.readFileSync(file);
  const s = buf.toString("latin1");
  // טבלת ההפניות: מקטע אחד רציף (כך כרום כותב)
  const xref = +s.slice(s.lastIndexOf("startxref") + 9).trim().split(/\s/)[0];
  const head = /^xref\s+0 (\d+)\s+/.exec(s.slice(xref, xref + 60));
  if (!head) throw new Error(`${file}: מבנה לא מוכר`);
  const count = +head[1];
  const rows = s.slice(xref + head[0].length, xref + head[0].length + count * 20);
  const at = Array.from({ length: count }, (_, i) => (rows[i * 20 + 17] === "n" ? +rows.slice(i * 20, i * 20 + 10) : -1));
  const trailer = /trailer\s*(<<[\s\S]*?>>)\s*startxref/.exec(s.slice(xref))[1];
  const order = at.map((o, n) => [o, n]).filter(([o]) => o > 0).sort((a, b) => a[0] - b[0]);
  const objs = new Map(order.map(([o, n], i) => [n, buf.subarray(o, order[i + 1]?.[0] ?? xref)]));
  const text = (n) => objs.get(n).toString("latin1");

  const root = +/\/Root (\d+)/.exec(trailer)[1];
  let page = +/\/Pages (\d+)/.exec(text(root))[1];
  while (/\/Kids/.test(text(page))) page = +/\/Kids\s*\[\s*(\d+)/.exec(text(page))[1];
  const pg = text(page);
  const [, W, H] = /\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/.exec(pg).map(Number);
  const image = +/\/XObject\s*<<\/\w+ (\d+) 0 R>>/.exec(pg)[1];
  const content = +/\/Contents (\d+) 0 R/.exec(pg)[1];
  const refs = (n) => [...objs.values()].filter((o) => o.toString("latin1").includes(` ${n} 0 R`) || o.toString("latin1").includes(`[${n} 0 R`)).length;
  if (refs(image) !== 1 || refs(content) !== 1) throw new Error(`${file}: עמוד הכריכה משתף אובייקטים עם עמודים אחרים`);
  const mask = /\/SMask (\d+) 0 R/.exec(text(image))?.[1];

  const jpg = await sharp(art).resize({ width: 1000 }).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  const { width, height } = await sharp(jpg).metadata();
  const px = await sharp(art).resize(1, 1).raw().toBuffer();
  const h = H;
  const w = (h * width) / height;
  const draw = zlib.deflateSync(`${[...px].slice(0, 3).map((c) => ((c / 255) * 0.25).toFixed(3)).join(" ")} rg 0 0 ${W} ${H} re f q ${w.toFixed(3)} 0 0 ${h.toFixed(3)} ${((W - w) / 2).toFixed(3)} 0 cm /Cover Do Q`);
  const stream = (n, dict, data) => Buffer.concat([Buffer.from(`${n} 0 obj\n<<${dict} /Length ${data.length}>>\nstream\n`, "latin1"), data, Buffer.from("\nendstream\nendobj\n")]);
  objs.set(image, stream(image, `/Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, jpg));
  objs.set(content, stream(content, "/Filter /FlateDecode", draw));
  if (mask) objs.set(+mask, Buffer.from(`${mask} 0 obj\nnull\nendobj\n`));
  const res = pg.indexOf("/Resources");
  let depth = 0;
  let end = pg.indexOf("<<", res);
  do {
    if (pg.startsWith("<<", end)) { depth++; end += 2; } else if (pg.startsWith(">>", end)) { depth--; end += 2; } else end++;
  } while (depth);
  objs.set(page, Buffer.from(`${pg.slice(0, res)}/Resources <</ProcSet [/PDF /ImageC] /XObject <</Cover ${image} 0 R>>>>${pg.slice(end)}`, "latin1"));

  const out = [buf.subarray(0, order[0][0])];
  let pos = order[0][0];
  const pos2 = new Map();
  for (const [, n] of order) {
    pos2.set(n, pos);
    out.push(objs.get(n));
    pos += objs.get(n).length;
  }
  const table = Array.from({ length: count }, (_, i) => (pos2.has(i) ? `${String(pos2.get(i)).padStart(10, "0")} 00000 n \n` : rows.slice(i * 20, i * 20 + 20))).join("");
  out.push(Buffer.from(`xref\n0 ${count}\n${table}trailer\n${trailer}\nstartxref\n${pos}\n%%EOF\n`, "latin1"));
  fs.writeFileSync(file, Buffer.concat(out));
  done++;
}
console.log(`${done} כריכות הוחלפו`);
// הגודל שמוצג ליד ההורדה
for (const n of Object.keys(pdfs.files)) if (fs.existsSync(`public/pdf/${n}.pdf`)) pdfs.files[n] = +(fs.statSync(`public/pdf/${n}.pdf`).size / 1e6).toFixed(1);
fs.writeFileSync("content/library/pdfs.json", JSON.stringify(pdfs));
