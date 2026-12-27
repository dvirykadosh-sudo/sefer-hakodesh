// תיקוני מבנה לטקסט הספרים: שאריות עריכה שנשארו בקובצי המקור. אין כאן שינוי ניסוח.
// נקרא מ-build-library.mjs. הרצה עצמאית על הספרייה הקיימת: node scripts/library-fixes.mjs, ואחריה build-sifrei-verses ו-build-sifrei-index
import fs from "node:fs";
import { pathToFileURL } from "node:url";

const AMOS = "נביא מן הנוקדים — טבע הנבואה וסוד לשונו של עמוס";
const LABEL = /^\s*ה?מסר\s*:?\s*$/, HEAD_MSG = /^\s*ה?מסר\s*:\s*(\S[\s\S]*)$/;
const clean = (s) => s.replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g, "").replace(/[「『] ?/g, "״").replace(/[」』]/g, "״").replace(/([א-ת])''([א-ת])/g, "$1״$2").replace(/״״([^״]+)״״/g, "״$1״").replace(/ {2,}/g, " ");

/** מאמרים שנכתבו לאתר ואינם בקובצי הספר: library-extra.txt. נכנסים לפני הסיכום של הפרק */
const EXTRA = {};
for (const part of fs.readFileSync(new URL("./library-extra.txt", import.meta.url), "utf8").replace(/\r/g, "").split(/^@ /m).slice(1)) {
  const [head, ...lines] = part.split("\n").filter((l) => l.trim());
  EXTRA[head.trim()] = lines.map((l) => l.startsWith("## ") ? { t: "h2", x: l.slice(3), essay: true } : l.startsWith("### ") ? { t: "h3", x: l.slice(4) } : l.startsWith("> ") ? { t: "msg", x: l.slice(2) } : { t: "p", x: l });
}

export function fixBlocks(code, ch, blocks) {
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = { ...blocks[i], x: clean(blocks[i].x) };
    // תחילתו של מאמר מספר עמוס שהועתקה גם לפרשת במדבר. המאמר השלם נמצא בעמוס א׳
    if (code === "nu" && b.x === AMOS) { while (blocks[i + 1] && blocks[i + 1].t !== "h2") i++; continue; }
    if (b.x === "<כותרת קצרה>") b.x = AMOS;
    // כותרת שנקטעה באמצע מילה ואין תחתיה מאמר
    if (code === "mb" && b.x.endsWith("קריאת אותות והבח") && blocks[i + 1]?.t === "h2") continue;
    if (b.t === "h3" && LABEL.test(b.x) && ["p", "msg"].includes(blocks[i + 1]?.t)) { out.push({ t: "msg", x: clean(blocks[++i].x) }); continue; }
    const m = b.t === "h3" && HEAD_MSG.exec(b.x);
    if (m) { out.push({ t: "msg", x: m[1] }); continue; }
    const cut = b.t === "p" ? b.x.split(/\s*>\s*המסר:\s*/) : [];
    if (cut.length === 2) { out.push({ t: "p", x: cut[0] }, { t: "msg", x: cut[1] }); continue; }
    // כמה כותרות משנה ברצף, לפני הפסקאות של כולן: שורה אחת
    const last = out.at(-1);
    if (b.t === "h3" && last?.t === "h3") { last.x += ` · ${b.x}`; continue; }
    out.push(b);
  }
  const more = EXTRA[`${code} ${ch}`];
  if (more && !out.some((b) => b.x === more[0].x)) { const at = out.findIndex((b) => b.t === "h2" && b.x === "סיכום"); out.splice(at < 0 ? out.length : at, 0, ...more); }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const dir = "content/library/";
  for (const f of fs.readdirSync(dir).filter((x) => /^[a-z]{2}\.json$/.test(x))) {
    const b = JSON.parse(fs.readFileSync(dir + f, "utf8")), was = JSON.stringify(b);
    let n = 0;
    for (const u of [...b.chapters, ...b.parashot.flatMap((p) => p.items)]) { const k = JSON.stringify(u.blocks); u.blocks = fixBlocks(b.code, u.ch, u.blocks); if (JSON.stringify(u.blocks) !== k) n++; }
    if (JSON.stringify(b) !== was) { fs.writeFileSync(dir + f, JSON.stringify(b)); console.log(b.code, n, "פרקים תוקנו"); }
  }
}
