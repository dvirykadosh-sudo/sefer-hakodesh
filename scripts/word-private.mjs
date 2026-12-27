// Word writes the computer user's name into docProps/core.xml ("last modified by"). Replace it in every file of public/word.
// node scripts/word-private.mjs [dir]
import fs from "node:fs";
import zlib from "node:zlib";

const dir = process.argv[2] ?? "public/word", NAME = "ספר הקודש";
let changed = 0;
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".docx"))) {
  const b = fs.readFileSync(`${dir}/${f}`), end = b.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6]));
  const parts = [], dirs = [];
  let n = b.readUInt16LE(end + 10), o = b.readUInt32LE(end + 16), off = 0, touched = false;
  while (n--) {
    const method = b.readUInt16LE(o + 10), size = b.readUInt32LE(o + 20), nl = b.readUInt16LE(o + 28), lo = b.readUInt32LE(o + 42);
    const name = b.subarray(o + 46, o + 46 + nl), at = lo + 30 + b.readUInt16LE(lo + 26) + b.readUInt16LE(lo + 28);
    let data = b.subarray(at, at + size), m = method, crc = b.readUInt32LE(o + 16), raw = b.readUInt32LE(o + 24);
    if (name.toString() === "docProps/core.xml") {
      const old = (method ? zlib.inflateRawSync(data) : data).toString("utf8");
      const s = old.replace(/(<cp:lastModifiedBy>)[^<]*/, `$1${NAME}`);
      if (s !== old) { touched = true; const r = Buffer.from(s); data = zlib.deflateRawSync(r); m = 8; crc = zlib.crc32(r); raw = r.length; }
    }
    const l = Buffer.alloc(30); l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(20, 4); l.writeUInt16LE(m, 8); l.writeUInt16LE(0x21, 12); l.writeUInt32LE(crc, 14); l.writeUInt32LE(data.length, 18); l.writeUInt32LE(raw, 22); l.writeUInt16LE(nl, 26);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(m, 10); c.writeUInt16LE(0x21, 14); c.writeUInt32LE(crc, 16); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(raw, 24); c.writeUInt16LE(nl, 28); c.writeUInt32LE(off, 42);
    parts.push(l, name, data); dirs.push(c, name); off += 30 + nl + data.length;
    o += 46 + nl + b.readUInt16LE(o + 30) + b.readUInt16LE(o + 32);
  }
  if (!touched) continue;
  const cd = Buffer.concat(dirs), e = Buffer.alloc(22), count = dirs.length / 2;
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(count, 8); e.writeUInt16LE(count, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(off, 16);
  fs.writeFileSync(`${dir}/${f}`, Buffer.concat([...parts, cd, e])); changed++;
}
console.log("cleaned", changed);
