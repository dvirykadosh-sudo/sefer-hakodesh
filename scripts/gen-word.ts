// קובצי Word ו-PDF לכל פרשה, מן הטקסט שבאתר (content/library), כדי שהאתר, ה-Word וה-PDF יהיו זהים.
// שלב א (כאן): קובץ docx לכל פרשה. שלב ב (gen-word.ps1, צריך Word): מילוי תוכן העניינים ושמירה כ-PDF.
// הרצה: npx tsx --conditions=react-server scripts/gen-word.ts <תיקיית ביניים> [ids]   ואז   powershell -File scripts/gen-word.ps1 <תיקיית ביניים>   ואז   npx tsx ... scripts/gen-word.ts --sizes
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import sharp from "sharp";
import { getBook, getIndex, hebNum, type Block } from "../src/lib/sifrei";
import { getVerseMap, pieces } from "../src/lib/sifrei-enrich";
import { countOf } from "../src/lib/count";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const W = `xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="${R}" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"`;
const PW = 9638, PH = 13606; // 17×24 ס״מ
const [GOLD, BLUE, BROWN, MUTED, CREAM] = ["B08D45", "2F5D93", "6B4A1B", "6E675C", "F4EEE1"];

function zip(files: [string, string | Buffer][]): Buffer {
  const out: Buffer[] = [], dir: Buffer[] = [];
  let off = 0;
  for (const [name, body] of files) {
    const raw = Buffer.from(body as string), n = Buffer.from(name), crc = zlib.crc32(raw), data = zlib.deflateRawSync(raw, { level: 9 });
    const l = Buffer.alloc(30); l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(20, 4); l.writeUInt16LE(8, 8); l.writeUInt32LE(crc, 14); l.writeUInt32LE(data.length, 18); l.writeUInt32LE(raw.length, 22); l.writeUInt16LE(n.length, 26);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(8, 10); c.writeUInt32LE(crc, 16); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(off, 42);
    out.push(l, n, data); dir.push(c, n); off += 30 + n.length + data.length;
  }
  const d = Buffer.concat(dir), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(d.length, 12); e.writeUInt32LE(off, 16);
  return Buffer.concat([...out, d, e]);
}

const run = (t: string, rpr = "") => `<w:r><w:rPr>${rpr}<w:rtl/></w:rPr><w:t xml:space="preserve">${esc(t)}</w:t></w:r>`;
const para = (style: string, runs: string, ppr = "") => `<w:p><w:pPr><w:pStyle w:val="${style}"/>${ppr}</w:pPr>${runs}</w:p>`;
const SMALL = `<w:color w:val="${MUTED}"/><w:sz w:val="16"/><w:szCs w:val="16"/>`;
const style = (id: string, name: string, ppr: string, rpr: string, extra = '<w:basedOn w:val="Normal"/>') => `<w:style w:type="paragraph" w:styleId="${id}"${id === "Normal" ? ' w:default="1"' : ""}><w:name w:val="${name}"/>${id === "Normal" ? "" : extra}<w:qFormat/><w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`;
const size = (n: number) => `<w:sz w:val="${n}"/><w:szCs w:val="${n}"/>`;
const bold = "<w:b/><w:bCs/>";
const color = (c: string) => `<w:color w:val="${c}"/>`;
const STYLES = `${X}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="David" w:hAnsi="David" w:cs="David" w:eastAsia="David"/>${size(25)}<w:lang w:val="he-IL" w:bidi="he-IL"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:bidi/><w:spacing w:after="110" w:line="312" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>${[
  style("Normal", "Normal", '<w:widowControl/><w:bidi/><w:jc w:val="both"/>', ""),
  style("Heading1", "heading 1", '<w:keepNext/><w:pageBreakBefore/><w:spacing w:before="0" w:after="60"/><w:jc w:val="left"/><w:outlineLvl w:val="0"/>', bold + size(52)),
  style("Heading2", "heading 2", `<w:keepNext/><w:keepLines/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="4" w:color="${GOLD}"/></w:pBdr><w:spacing w:before="420" w:after="160" w:line="264" w:lineRule="auto"/><w:jc w:val="left"/><w:outlineLvl w:val="1"/>`, bold + size(34)),
  style("Heading3", "heading 3", '<w:keepNext/><w:keepLines/><w:spacing w:before="240" w:after="80"/><w:jc w:val="left"/><w:outlineLvl w:val="2"/>', bold + color(BROWN) + size(27)),
  style("Opening", "Opening", '<w:keepNext/><w:spacing w:after="240"/><w:jc w:val="left"/>', color(BLUE) + size(30)),
  style("Message", "Message", `<w:keepLines/><w:pBdr>${["top", "left", "bottom", "right"].map((s) => `<w:${s} w:val="single" w:sz="4" w:space="8" w:color="${CREAM}"/>`).join("")}</w:pBdr><w:shd w:val="clear" w:color="auto" w:fill="${CREAM}"/><w:spacing w:before="220" w:after="320"/><w:ind w:left="200" w:right="200"/><w:jc w:val="left"/>`, ""),
  style("Center", "Center", '<w:jc w:val="center"/>', color(MUTED) + size(28)),
  style("Foot", "Foot", '<w:spacing w:after="0"/><w:jc w:val="center"/>', color(MUTED) + size(18)),
  style("Name", "Name", `<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="12" w:color="${GOLD}"/></w:pBdr><w:spacing w:after="260"/><w:jc w:val="center"/>`, bold + size(64)),
  style("Contents", "Contents", '<w:pageBreakBefore/><w:spacing w:after="200"/><w:jc w:val="left"/>', bold + size(40)),
  style("TOC1", "toc 1", `<w:keepNext/><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="7638"/></w:tabs><w:spacing w:before="160" w:after="40"/><w:jc w:val="left"/>`, bold + size(26)),
  style("TOC2", "toc 2", `<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="7638"/></w:tabs><w:spacing w:after="20" w:line="276" w:lineRule="auto"/><w:ind w:left="240"/><w:jc w:val="left"/>`, size(23)),
].join("")}</w:styles>`;

const pic = (rid: string, cx: number, cy: number) => `<w:r><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="2" behindDoc="0" locked="1" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV><wp:extent cx="${cx}" cy="${cy}"/><wp:wrapNone/><wp:docPr id="1" name="cover" descr="כריכת הפרשה"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="cover.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r>`;

interface Part { code?: string; en?: string; title: string; opening: string; ch: number; blocks: Block[] }
function docx(o: { cover: Buffer; book: string; title: string; note: string; code: string; en: string; parts: Part[] }): Buffer {
  const maps = new Map<string, ReturnType<typeof getVerseMap>>();
  const verses = (c: string) => { if (!maps.has(c)) maps.set(c, getVerseMap(c)); return maps.get(c)!; };
  const inline = (t: string, s: Part) => pieces(t, verses(s.code ?? o.code), s.en ?? o.en, s.ch).map((p) => {
    if (p.k !== "q") return run(p.x);
    const label = (p as { label?: string }).label;
    return run(`«${p.x}»`) + (label ? run(` (${label})`, SMALL) : "");
  }).join("");
  const body = [
    para("Center", pic("rId10", PW * 635, PH * 635)),
    para("Center", run(o.book), '<w:pageBreakBefore/><w:spacing w:before="3400" w:after="60"/>'),
    para("Name", run(o.title)),
    para("Center", run(o.note), '<w:spacing w:after="1500"/>'),
    para("Center", run("לזכרה של חיה רבקה בת שרה ואברהם"), '<w:spacing w:after="40"/>'),
    para("Center", run("ולרפואת שמעון רפאל בן מילכה")),
    para("Contents", run("תוכן העניינים")),
    `<w:p><w:pPr><w:pStyle w:val="TOC1"/></w:pPr><w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\o "1-2" \\h \\z \\u </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>`,
    ...o.parts.flatMap((s) => [
      para("Heading1", run(s.title)),
      ...(s.opening ? [para("Opening", run(s.opening))] : []),
      ...s.blocks.map((b) =>
        b.t === "h2" ? para("Heading2", run(b.x))
          : b.t === "h3" ? para("Heading3", run(b.x))
            : b.t === "msg" ? para("Message", `${run("המסר", bold + color(BLUE) + size(22))}<w:r><w:br/></w:r>${inline(b.x, s)}`)
              : para("Normal", inline(b.x, s))),
    ]),
  ].join("");
  const foot = `<w:p><w:pPr><w:pStyle w:val="Foot"/></w:pPr>${run(`${o.title} · `)}<w:fldSimple w:instr=" PAGE "><w:r><w:t>1</w:t></w:r></w:fldSimple></w:p>`;
  const ct = "application/vnd.openxmlformats-officedocument.wordprocessingml.";
  return zip([
    ["[Content_Types].xml", `${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="${ct}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${ct}styles+xml"/><Override PartName="/word/footer1.xml" ContentType="${ct}footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`],
    ["_rels/.rels", `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`],
    ["docProps/core.xml", `${X}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${esc(`${o.title}, ${o.book}`)}</dc:title><dc:creator>ספר הקודש</dc:creator><dc:language>he-IL</dc:language></cp:coreProperties>`],
    ["word/_rels/document.xml.rels", `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${R}/footer" Target="footer1.xml"/><Relationship Id="rId10" Type="${R}/image" Target="media/cover.jpg"/></Relationships>`],
    ["word/media/cover.jpg", o.cover],
    ["word/styles.xml", STYLES],
    ["word/footer1.xml", `${X}<w:ftr ${W}>${foot}</w:ftr>`],
    ["word/document.xml", `${X}<w:document ${W}><w:body>${body}<w:sectPr><w:footerReference w:type="default" r:id="rId2"/><w:pgSz w:w="${PW}" w:h="${PH}"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000" w:header="0" w:footer="480" w:gutter="0"/><w:titlePg/><w:bidi/></w:sectPr></w:body></w:document>`],
  ]);
}

/** כרכי ה-PDF של הספרים: [שם הקובץ, ספר, מפרק, עד פרק][]. הטווח כתוב גם על הכריכה (art/volumes) */
const VOLUMES: Record<string, [string, number, number][]> = {
  "yehoshua-1": [["ys", 1, 10]], "yehoshua-2": [["ys", 11, 24]], "shoftim-1": [["sf", 1, 10]], "shoftim-2": [["sf", 11, 21]],
  "shmuel-a-1": [["sa", 1, 10]], "shmuel-a-2": [["sa", 11, 19]], "shmuel-a-3": [["sa", 20, 31]], "shmuel-b-1": [["sb", 1, 7]], "shmuel-b-2": [["sb", 8, 16]], "shmuel-b-3": [["sb", 17, 24]],
  "melachim-1": [["ma", 1, 6]], "melachim-2": [["ma", 7, 18]], "melachim-3": [["ma", 19, 22], ["mb", 1, 9]], "melachim-4": [["mb", 10, 25]],
  "yeshayahu-1": [["is", 1, 11]], "yeshayahu-2": [["is", 12, 23]], "yeshayahu-3": [["is", 24, 33]], "yeshayahu-4": [["is", 34, 44]], "yeshayahu-5": [["is", 45, 55]], "yeshayahu-6": [["is", 56, 66]],
  "yirmiyahu-1": [["jr", 1, 11]], "yirmiyahu-2": [["jr", 12, 24]], "yirmiyahu-3": [["jr", 25, 37]], "yirmiyahu-4": [["jr", 38, 52]],
  "yechezkel-1": [["ez", 1, 15]], "yechezkel-2": [["ez", 16, 31]], "yechezkel-3": [["ez", 32, 48]],
  "trei-asar-1": [["ho", 1, 14], ["jl", 1, 4]], "trei-asar-2": [["am", 1, 9], ["ob", 1, 1], ["jn", 1, 4]], "trei-asar-3": [["mi", 1, 7], ["na", 1, 3], ["hb", 1, 3], ["zp", 1, 3], ["hg", 1, 2]], "trei-asar-4": [["zc", 1, 8]], "trei-asar-5": [["zc", 9, 14], ["ml", 1, 3]],
  "tehillim-1": [["ps", 1, 23]], "tehillim-2": [["ps", 24, 40]], "tehillim-3": [["ps", 41, 58]], "tehillim-4": [["ps", 59, 82]], "tehillim-5": [["ps", 83, 105]], "tehillim-6": [["ps", 106, 128]], "tehillim-7": [["ps", 129, 150]],
  "mishlei-1": [["pr", 1, 16]], "mishlei-2": [["pr", 17, 31]], "iyov-1": [["jb", 1, 21]], "iyov-2": [["jb", 22, 42]],
  "megillot-1": [["ss", 1, 8], ["ru", 1, 4], ["lm", 1, 5]], "megillot-2": [["ec", 1, 12]], "megillot-3": [["es", 1, 10]], daniel: [["dn", 1, 12]],
  "ezra-nechemya-1": [["er", 1, 10]], "ezra-nechemya-2": [["ne", 1, 13]], "ezra-nechemya": [["er", 1, 10], ["ne", 1, 13]],
  "divrei-hayamim-1": [["ca", 1, 20]], "divrei-hayamim-2": [["ca", 21, 29], ["cb", 1, 11]], "divrei-hayamim-3": [["cb", 12, 36]],
  "sefer-bereshit-1": [["gn", 1, 27]], "sefer-bereshit-2": [["gn", 28, 50]], "sefer-bereshit": [["gn", 1, 50]], "sefer-shemot-1": [["ex", 1, 24]], "sefer-shemot-2": [["ex", 25, 40]], "sefer-shemot": [["ex", 1, 40]],
  "sefer-vayikra": [["lv", 1, 27]], "sefer-bamidbar": [["nu", 1, 36]], "sefer-devarim": [["dt", 1, 34]],
};

/** הכריכה כולה על עמוד 17×24: הציור צר מעט מן הדף, ובצדדים ממשיך אותו עותק מטושטש שלו */
async function page(art: string) {
  const w = 1100, h = Math.round((w * PH) / PW);
  const top = await sharp(art).resize({ height: h }).toBuffer();
  return sharp(art).resize({ width: w, height: h, fit: "fill" }).blur(24).composite([{ input: top, gravity: "centre" }]).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}
const PART = { a: " (תחילתו)", b: " (המשכו)", full: "" } as const;
const WORD = "public/word", PDFS = "content/library/pdfs.json";
async function main() {
  const [out, ids] = process.argv.slice(2);
  if (out === "--sizes") {
    const p = JSON.parse(fs.readFileSync(PDFS, "utf8")), mb = (f: string) => +(fs.statSync(f).size / 1e6).toFixed(1);
    for (const n of fs.readdirSync("public/pdf").filter((f) => /^[a-z0-9-]+\.pdf$/.test(f)).map((f) => f.slice(0, -4))) p.files[n] = mb(`public/pdf/${n}.pdf`);
    p.word = Object.fromEntries(fs.readdirSync(WORD).filter((f) => f.endsWith(".docx")).map((f) => [f.slice(0, -5), Math.max(0.1, mb(`${WORD}/${f}`))]));
    fs.writeFileSync(PDFS, JSON.stringify(p));
    return console.log("word", Object.keys(p.word).length);
  }
  fs.mkdirSync(out, { recursive: true });
  let n = 0;
  if (ids === "--volumes") {
    const only = process.argv[4]?.split(",");
    for (const [name, ranges] of Object.entries(VOLUMES)) {
      if (only && !only.includes(name)) continue;
      const books = ranges.map(([code]) => getBook(code)!), many = books.length > 1;
      const parts: Part[] = ranges.flatMap(([code, from, to], k) => {
        const b = books[k], pre = many ? `${b.he}, ` : "", at = { code, en: b.en };
        return b.parashot.length
          ? b.parashot.flatMap((p) => p.items.filter((i) => i.ch >= from && i.ch <= to).map((i) => ({ ...at, title: `פרשת ${p.he}, פרק ${hebNum(i.ch)}${PART[(i.part ?? "full") as keyof typeof PART]}`, opening: i.opening, ch: i.ch, blocks: i.blocks })))
          : b.chapters.filter((c) => c.ch >= from && c.ch <= to).map((c) => ({ ...at, title: `${pre}${code === "ps" ? "מזמור" : "פרק"} ${hebNum(c.ch)}`, opening: c.opening, ch: c.ch, blocks: c.blocks }));
      });
      const blocks = parts.flatMap((p) => p.blocks), words = blocks.reduce((k, x) => k + x.x.split(/\s+/).length, 0);
      const range = ranges.map(([, from, to], k) => `${books[k].he}${from === to ? "" : ` ${hebNum(from)}–${hebNum(to)}`}`).join(", ");
      const cover = await page(`${process.env.ART ?? "art"}/volumes/${name}.jpg`);
      fs.writeFileSync(path.join(out, `${name}.docx`), docx({ cover, book: "ספר הקודש", title: range, code: ranges[0][0], en: books[0].en, note: `${countOf(blocks.filter((x) => x.essay).length, "מאמרים")}, כ-${countOf(Math.round(words / 12000), "שעות")} קריאה`, parts }));
      n++;
    }
    return console.log("volumes", n);
  }
  for (const bk of getIndex()!.sections.flatMap((s) => s.books)) {
    const b = getBook(bk.code)!;
    for (const p of b.parashot) {
      if (ids && !ids.split(",").includes(p.id)) continue;
      const words = p.items.flatMap((i) => i.blocks).reduce((k, x) => k + x.x.split(/\s+/).length, 0);
      const essays = p.items.flatMap((i) => i.blocks).filter((x) => x.essay).length;
      const cover = await page(`${process.env.ART ?? "art"}/parashot/${p.id}.jpg`);
      fs.writeFileSync(path.join(out, `parashat-${p.id}.docx`), docx({
        cover, book: `ספר ${b.he}`, title: `פרשת ${p.he}`, code: b.code, en: b.en,
        note: `${countOf(essays, "מאמרים")}, כ-${Math.round(words / 200)} דקות קריאה`,
        parts: p.items.map((i) => ({ title: `פרק ${hebNum(i.ch)}${PART[(i.part ?? "full") as keyof typeof PART]}`, opening: i.opening, ch: i.ch, blocks: i.blocks })),
      }));
      n++;
    }
  }
  console.log("docx", n);
}
void main();
