/** בדיקת מאגר הידע: לכל ערך יש מקור שקיים באתר, והמילה שעליה הוא נשען באמת כתובה בו */
import { HUNDRED } from "../src/data/hundred";
import { INTROS } from "../src/data/commentator-intros";
import { parseUrlRef } from "../src/lib/refs";
import { allKnow, knowSource, matchKnow, nicknames, whoIsNick } from "../src/lib/know";
const bare = (s: string) => s.replace(/[\u0591-\u05c7]/g, (c) => (c === "\u05be" ? " " : "")).replace(/<[^>]*>/g, " ").replace(/['"׳״]/g, "").replace(/\s+/g, " ");
let bad = 0;
const seen = new Set<string>();
const want = HUNDRED.flatMap(([, l]) => l);
if (want.length !== 100) { bad++; console.log("✗ מאה שאלות:", want.length); }
for (const q of want) { const k = matchKnow(q), n = whoIsNick(q); if ((!k && !n) || (/^(למה|מתי|עד)/.test(q) && k?.t !== q)) { bad++; console.log("✗ אין תשובה:", q); } else if (process.argv.includes("--show")) console.log(q, "→", n?.n ?? k?.t); }
for (const [, he, , , s] of INTROS) if (!parseUrlRef(s)?.book) { bad++; console.log("✗ מבוא:", he, s); }
for (const k of [...allKnow(), ...nicknames().map((n) => ({ c: "name", t: n.n, ref: n.ref, kw: n.kw }))]) {
  const key = `${k.c}|${k.t}`;
  if (seen.has(key)) { bad++; console.log("✗ כפול:", key); }
  seen.add(key);
  if (!k.ref) continue;
  const s = knowSource(k.ref);
  if (!s) { bad++; console.log("✗ אין מקור:", k.t, k.ref); continue; }
  const text = bare(s.v.map((v) => v.t).join(" "));
  if (k.kw && !text.includes(bare(k.kw))) { bad++; console.log(`✗ ${k.t} (${k.ref}) לא נמצא "${k.kw}":`, text.slice(0, 170)); }
}
console.log(bad ? `${bad} בעיות` : `✓ ${seen.size} ערכים, לכל אחד מקור שנבדק`);
process.exit(bad ? 1 : 0);
