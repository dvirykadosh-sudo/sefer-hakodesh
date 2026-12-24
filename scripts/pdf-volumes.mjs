// מחליף את עמוד הכריכה בכרכי ה-PDF הגדולים (שנוצרו ב-Word) בכריכה מ-art/volumes, בעדכון שנוסף בסוף הקובץ. שאר העמודים לא משתנים.
// הרצה: node scripts/gen-covers.mjs volumes && node scripts/pdf-volumes.mjs   אפשר להריץ שוב: העדכון הקודם מוחלף.
import fs from "node:fs";
import zlib from "node:zlib";

const MARK = "\n%sefer-cover\n";
let n = 0;
for (const f of fs.readdirSync("art/volumes")) {
  const name = f.slice(0, -4), file = `public/pdf/${name}.pdf`;
  let buf = fs.readFileSync(file);
  const old = buf.indexOf(MARK, 0, "latin1");
  if (old > 0) buf = buf.subarray(0, old);
  const s = buf.toString("latin1");
  const starts = [...s.matchAll(/startxref\s+(\d+)/g)].map((m) => +m[1]);
  const table = starts.find((x) => /^xref\s+0 [1-9]/.test(s.slice(x, x + 20)));
  const head = /^xref\s+0 (\d+)\s+/.exec(s.slice(table, table + 60));
  if (!head) throw new Error(`${file}: מבנה לא מוכר`);
  const obj = (i) => { const p = +s.slice(table + head[0].length + i * 20, table + head[0].length + i * 20 + 10); return s.slice(p, s.indexOf("endobj", p)); };
  const trailer = /trailer\s*<<([\s\S]*?)>>\s*startxref/.exec(s.slice(starts.at(-1)))[1];
  const size = +/\/Size (\d+)/.exec(trailer)[1];
  let page = +/\/Pages (\d+)/.exec(obj(+/\/Root (\d+)/.exec(trailer)[1]))[1];
  while (/\/Kids/.test(obj(page))) page = +/\/Kids\s*\[\s*(\d+)/.exec(obj(page))[1];
  const pg = obj(page);
  const parent = /\/Parent (\d+ 0 R)/.exec(pg)[1], [, W, H] = /\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)\s*\]/.exec(pg);
  const jpg = fs.readFileSync(`art/volumes/${f}`);
  let q = 2;
  while (!(jpg[q] === 0xff && jpg[q + 1] >= 0xc0 && jpg[q + 1] <= 0xc2)) q += 2 + jpg.readUInt16BE(q + 2);
  const [h, w] = [jpg.readUInt16BE(q + 5), jpg.readUInt16BE(q + 7)];
  const draw = zlib.deflateSync(`q ${W} 0 0 ${H} 0 0 cm /Cover Do Q`);
  const [img, content] = [size, size + 1];
  const stream = (i, dict, data) => Buffer.concat([Buffer.from(`${i} 0 obj\n<<${dict}/Length ${data.length}>>\nstream\n`, "latin1"), data, Buffer.from("\nendstream\nendobj\n")]);
  const parts = [[page, Buffer.from(`${page} 0 obj\n<</Type/Page/Parent ${parent}/MediaBox[0 0 ${W} ${H}]/Resources<</ProcSet[/PDF/ImageC]/XObject<</Cover ${img} 0 R>>>>/Contents ${content} 0 R>>\nendobj\n`)],
    [img, stream(img, `/Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`, jpg)], [content, stream(content, "/Filter/FlateDecode", draw)]];
  let pos = buf.length + MARK.length;
  const out = [buf, Buffer.from(MARK)], at = new Map();
  for (const [i, b] of parts) { at.set(i, pos); out.push(b); pos += b.length; }
  const row = (i) => `${String(at.get(i)).padStart(10, "0")} 00000 n \n`;
  const rest = trailer.replace(/\/Size \d+/, `/Size ${size + 2}`).replace(/\/(Prev|XRefStm) \d+/g, "");
  out.push(Buffer.from(`xref\n${page} 1\n${row(page)}${img} 2\n${row(img)}${row(content)}trailer\n<<${rest}/Prev ${starts.at(-1)}>>\nstartxref\n${pos}\n%%EOF\n`, "latin1"));
  fs.writeFileSync(file, Buffer.concat(out));
  n++;
}
const pdfs = JSON.parse(fs.readFileSync("content/library/pdfs.json", "utf8"));
for (const k of Object.keys(pdfs.files)) if (fs.existsSync(`public/pdf/${k}.pdf`)) pdfs.files[k] = +(fs.statSync(`public/pdf/${k}.pdf`).size / 1e6).toFixed(1);
fs.writeFileSync("content/library/pdfs.json", JSON.stringify(pdfs));
console.log(`${n} כרכים קיבלו כריכה חדשה`);
