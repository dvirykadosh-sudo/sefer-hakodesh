// בדיקת מהירות עם עצירה בירידה: זמן תשובה של השרת ומשקל הדף, מול התקרות שכאן.
//   BASE_URL=http://localhost:3100 npm run test:speed
import { gzipSync } from "node:zlib";
const base = (process.env.BASE_URL ?? "http://localhost:3100").replace(/\/$/, "");
/** [דף, תקרת אלפיות שנייה, תקרת HTML דחוס ב-KB, תקרת סקריפטים דחוסים ב-KB] */
const PAGES = [["/", 700, 90, 420], ["/library", 700, 120, 420], ["/ask", 700, 60, 420], ["/siddur", 700, 60, 420], ["/disputes", 900, 160, 420], ["/kids", 700, 90, 420], ["/week", 900, 90, 420], ["/halacha", 900, 110, 420], ["/settings", 700, 60, 420], ["/sugyot", 700, 90, 420]];
const size = new Map(); let bad = 0;
const js = async (u) => { if (!size.has(u)) size.set(u, gzipSync(Buffer.from(await (await fetch(base + u)).arrayBuffer())).length); return size.get(u); };
for (const [p, ms, kb, jk] of PAGES) {
  const t = []; let html = "", status = 0;
  for (let i = 0; i < 6; i++) { const a = performance.now(), r = await fetch(base + p); html = await r.text(); status = r.status; if (i) t.push(performance.now() - a); }
  t.sort((a, b) => a - b); const mid = t[2], h = gzipSync(html).length / 1024;
  const s = (await Promise.all([...new Set([...html.matchAll(/<script[^>]+src="(\/_next\/static\/[^"]+)"/g)].map((m) => m[1]))].map(js))).reduce((a, b) => a + b, 0) / 1024;
  const no = [status !== 200 && `סטטוס ${status}`, mid > ms && `זמן מעל ${ms}`, h > kb && `HTML מעל ${kb}KB`, s > jk && `סקריפטים מעל ${jk}KB`].filter(Boolean);
  if (no.length) bad++;
  console.log(`${no.length ? "✗" : "✓"} ${p}  ${mid.toFixed(0)}ms  HTML ${h.toFixed(0)}KB  JS ${s.toFixed(0)}KB  ${no.join(", ")}`);
}
console.log(bad ? `${bad} דפים חרגו מהתקרה` : "כל הדפים בתוך התקרה");
process.exitCode = bad ? 1 : 0;
