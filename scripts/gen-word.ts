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

interface Part { title: string; opening: string; ch: number; blocks: Block[] }
function docx(o: { cover: Buffer; book: string; title: string; note: string; code: string; en: string; parts: Part[] }): Buffer {
  const verses = getVerseMap(o.code);
  const inline = (t: string, ch: number) => pieces(t, verses, o.en, ch).map((p) => {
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
            : b.t === "msg" ? para("Message", `${run("המסר", bold + color(BLUE) + size(22))}<w:r><w:br/></w:r>${inline(b.x, s.ch)}`)
              : para("Normal", inline(b.x, s.ch))),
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
