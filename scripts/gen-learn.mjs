// בונה את content/learn ו-content/mishnah מטיוטות שנכתבו לפי הטקסט השמור, אחרי בדיקה.
// שימוש: node scripts/gen-learn.mjs <תיקיית briefs> <תיקיית חבילות> <תיקיית משנה>
import fs from "node:fs";
import path from "node:path";
const [A, B, M] = process.argv.slice(2), J = (f) => JSON.parse(fs.readFileSync(f, "utf8")), ls = (d, p) => (fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.startsWith(p) && f.endsWith(".json")) : []);
const God = (s) => s.replace(/(^|[^א-ת])([ולבכמש]?)יהוה(?![א-ת])/g, "$1$2ה׳"), bad = (s) => /יהוה|[a-zA-Z*#`]|undefined/.test(s), fix = (s) => God(s).replace(/\bרשי(?=[\s.,:])/g, "רש״י").replace(/(^|[\s(])([ולבכמשה]?)רשי(?=[\s.,:;])/g, "$1$2רש״י").replace(/"/g, "״").trim();
const deep = (x) => (typeof x === "string" ? fix(x) : Array.isArray(x) ? x.map(deep) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, deep(v)])) : x);
const all = (x) => (typeof x === "string" ? [x] : x && typeof x === "object" ? Object.values(x).flatMap(all) : []);
const pl = (h) => h.replace(/<span class="(?:mam-kq-k|k-velo-q[^"]*)">[\s\S]*?<\/span>/g, "").replace(/<[^>]*>/g, "").replace(/&[a-z]+;/g, " ").replace(/[\u0591-\u05c7\u034f]/g, (c) => (c === "־" ? " " : "")).replace(/[^א-ת ]/g, " ").replace(/\s+/g, " ").trim();
const put = (f, x) => (fs.mkdirSync(path.dirname(f), { recursive: true }), fs.writeFileSync(f, JSON.stringify(x)));
// תקצירי הפרקים
const briefs = {};
for (const f of ls(A, "")) { const b = f.replace(/_\d+\.json$/, "").replace(/_/g, " "), n = J(`content/tanakh/${b.replace(/ /g, "_")}.json`).length; briefs[b] ??= Array(n).fill(null); for (const x of J(path.join(A, f))) if (!bad(God(x.s + " " + x.q))) briefs[b][x.c - 1] = { s: (b === "Song of Songs" ? "כפשוטו, והכול משל לאהבה שבין הקב״ה לכנסת ישראל: " : "") + fix(x.s), q: fix(x.q) }; else console.log("דולג", b, x.c, x.s.slice(0, 60)); }
put("content/learn/briefs.json", briefs);
console.log("פרקים", Object.values(briefs).flat().filter(Boolean).length);
// חבילת פרשה
const packs = Array.from({ length: 54 }, (_, i) => { const r = path.join(B, `rashi-${i + 1}.json`), t = path.join(B, `teach-${i + 1}.json`); if (!fs.existsSync(r) || !fs.existsSync(t)) return null; const x = deep({ rashi: J(r), ...J(t) }); const w = all(x).filter(bad); if (w.length) console.log("פרשה", i + 1, w[0].slice(0, 80)); return x; });
put("content/learn/parasha.json", packs); console.log("פרשות", packs.filter(Boolean).length);
// מאגר השאלות: התשובה חייבת להופיע בפסוק, ושום מילה ממנה לא בשאלה
const bank = {}; let drop = 0;
for (const f of ls(B, "bank-")) { const b = f.replace(/^bank-/, "").replace(/-\d+\.json$/, "").replace(/_/g, " "), T = J(`content/tanakh/${b.replace(/ /g, "_")}.json`); for (const x of J(path.join(B, f))) { const v = T[x.c - 1]?.[x.v - 1], a = pl(x.a ?? ""), q = ` ${pl(x.q ?? "")} `; if (!v || !a || a.split(" ").length > 5 || /יהוה/.test(a) || !` ${pl(v)} `.includes(` ${a} `) || a.split(" ").some((w) => w.length > 2 && q.includes(` ${w} `)) || /^ו?(י|ת)[א-ת]{2,}$/.test(a) && a.startsWith("וי") || bad(God(x.q))) { drop++; continue; } (bank[b] ??= []).push({ c: x.c, v: x.v, q: fix(x.q), a: x.a.trim(), l: [1, 2, 3].includes(x.l) ? x.l : 2 }); } }
if (Object.keys(bank).length) put("content/learn/bank.json", bank); console.log("שאלות", Object.values(bank).flat().length, "נפסלו", drop);
// משנה
const mish = {};
for (const f of ls(B, "mish-")) { const x = deep(J(path.join(B, f))); if (all(x).some(bad)) { console.log("משנה: לבדוק", f); continue; } mish[f.slice(5, -5).replace(/_/g, " ")] = x; }
put("content/learn/mishnah.json", mish); console.log("מסכתות עם מבוא", Object.keys(mish).length);
let n = 0; for (const f of ls(M, "r-")) { const x = J(path.join(M, f)); if (x.license !== "Public Domain") throw new Error(f); put(`content/mishnah/${f.slice(2)}`, x.text.map((c) => c.map((m) => m.replace(/<(?!\/?b>)[^>]*>/g, "").replace(/\s*:?\s*$/, ":").trim()))); n++; }
console.log("מסכתות", n);
