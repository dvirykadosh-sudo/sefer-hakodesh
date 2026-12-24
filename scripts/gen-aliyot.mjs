// חלוקת כל פרשה לשבע עליות, מתוך מבנה הפרשות של Sefaria → src/data/aliyot.json
import fs from "node:fs";
const idx = JSON.parse(fs.readFileSync("content/library/index.json", "utf8")).sections[0].books;
const out = {};
for (const b of idx) {
  const r = await fetch(`https://www.sefaria.org/api/v2/raw/index/${b.en}`);
  if (!r.ok) throw new Error(`${b.en}: ${r.status}`);
  const nodes = (await r.json()).alt_structs.Parasha.nodes;
  for (const p of b.parashot) {
    const n = nodes.find((x) => x.wholeRef.startsWith(`${b.en} ${p.from[0]}:${p.from[1]}-`));
    if (!n) throw new Error(`${b.code}/${p.id}: לא נמצאה ב-Sefaria`);
    // "Leviticus 1:14-2:6" | "Genesis 1:1-5" | "Genesis 1:1"
    out[`${b.code}/${p.id}`] = n.refs.slice(0, 7).map((ref) => {
      const m = ref.slice(b.en.length + 1).match(/^(\d+):(\d+)(?:[-–](?:(\d+):)?(\d+))?$/);
      if (!m) throw new Error(ref);
      return [+m[1], +m[2], +(m[3] ?? m[1]), +(m[4] ?? m[2])];
    });
  }
}
fs.writeFileSync("src/data/aliyot.json", `{\n${Object.entries(out).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n")}\n}\n`);
console.log(Object.keys(out).length, "פרשות");
