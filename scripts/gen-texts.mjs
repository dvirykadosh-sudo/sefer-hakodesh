// שומר מקומית ספרים ברישיון פתוח מתוך src/data/live-texts.ts, כדי שייפתחו מיד: content/texts/<id>.json.  הרצה: node scripts/gen-texts.mjs
import fs from "node:fs";

const src = fs.readFileSync("src/data/live-texts.ts", "utf8");
const books = src.split("\n").filter((l) => l.startsWith("  { id:")).map((l) => new Function(`return ${l.trim().replace(/,$/, "")}`)());
const get = async (path) => {
  for (let i = 0; i < 12; i++) {
    const r = await fetch(`https://www.sefaria.org/api/${path}`).catch(() => null);
    const t = (await r?.text().catch(() => "")) ?? "";
    if (r?.ok && /^[\[{]/.test(t)) return JSON.parse(t);
    await new Promise((x) => setTimeout(x, (Number(r?.headers.get("retry-after")) || 4) * 1000));
  }
  throw new Error(path);
};
const flat = (x) => (Array.isArray(x) ? x.flatMap(flat) : typeof x === "string" && x.trim() ? [x] : []);
fs.mkdirSync("content/texts", { recursive: true });
await Promise.all((process.argv[2] ? [process.argv[2]] : ["chafetz-chaim", "ben-ish-hai"]).map(async (id) => {
  const b = books.find((x) => x.id === id);
  const vs = (await get(`texts/versions/${encodeURIComponent(b.en)}`)).filter((v) => v.language === "he" && v.license);
  if (vs.some((v) => !/^(CC-BY-SA|Public Domain|CC0|CC-BY)$/.test(v.license))) throw new Error(`רישיון: ${id}`);
  const refs = b.parts.flatMap((p) => p[0].split("|").map((r) => `${b.en}, ${r}`));
  const got = {};
  for (let i = 0; i < refs.length; i += 14) Object.assign(got, await get(`bulktext/${refs.slice(i, i + 14).map(encodeURIComponent).join("|")}`));
  const parts = b.parts.map((p) => p[0].split("|").flatMap((r) => flat(got[`${b.en}, ${r}`]?.he)));
  parts.forEach((x, i) => x.length || console.warn("ריק:", id, b.parts[i][0]));
  fs.writeFileSync(`content/texts/${id}.json`, JSON.stringify({ version: vs.map((v) => v.versionTitle).join(", "), license: vs[0].license, source: vs[0].versionSource, parts }) + "\n");
  console.log(id, parts.length, fs.statSync(`content/texts/${id}.json`).size);
}));
