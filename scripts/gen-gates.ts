/** שערי לימוד מתוך content/gates-src/*.txt.  npx tsx scripts/gen-gates.ts
 *  @id|כותרת|משפט|מבוא|קבוצה|plain?   # חלק   מקור|כותרת|הסבר
 *  מקור: Genesis 1:1 · M:Berakhot 1:1 · R:Genesis 1:1:1 (רש״י) · N: (רמב״ן) · O: (אור החיים) · S: (ספורנו) · E: (אבן עזרא) · -  (בלי ציטוט). אחרי ~ : מילה ראשונה..מילה אחרונה לחיתוך */
import fs from "node:fs";
import { localComment } from "../src/lib/comment-store";
import { BOOKS } from "../src/lib/catalog";
import { mishnahText, tractate } from "../src/lib/mishnah-local";
import { localBook, plainText } from "../src/lib/tanakh-local";
const COM: Record<string, [string, string]> = { R: ["Rashi", "רש״י"], N: ["Ramban", "רמב״ן"], O: ["Or HaChaim", "אור החיים"], S: ["Sforno", "ספורנו"], E: ["Ibn Ezra", "אבן עזרא"] };
const file = "src/data/gates.json", old = (JSON.parse(fs.readFileSync(file, "utf8")) as { id: string; g?: string }[]);
const clean = (s: string) => s.replace(/<[^>]*>/g, "").replace(/[\u0591-\u05af\u034f]/g, "").replace(/\s+/g, " ").trim(), bare = (s: string) => s.replace(/[\u0591-\u05c7]/g, "");
/** חיתוך מהמקור עצמו, לפי המילים שבקצוות (בלי ניקוד) */
function cut(text: string, how?: string): string | null {
  if (!how) return text; const [a, b] = how.split(".."), w = text.split(" "), f = (p: string, from: number) => { const q = p.trim().split(" "); for (let i = from; i <= w.length - q.length; i++) if (q.every((x, k) => bare(w[i + k]).replace(/[.,:;"״׳'()־-]/g, "") === x.replace(/[.,:;"״׳'()־-]/g, ""))) return [i, i + q.length] as const; return null; };
  const s = f(a, 0); if (!s) return null; const e = b ? f(b, s[0]) : null; if (b && !e) return null; return w.slice(s[0], b ? e![1] : s[1]).join(" ").replace(/[,;:]$/, "");
}
let bad = 0; const gates = [], err = (m: string) => { bad++; console.log("✗", m); };
for (const f of fs.readdirSync("content/gates-src").filter((x) => x.endsWith(".txt")).sort()) for (const block of fs.readFileSync(`content/gates-src/${f}`, "utf8").replace(/\r/g, "").split(/^@/m).slice(1)) {
  const l = block.split("\n").map((x) => x.trim()).filter(Boolean), [id, t, sub, intro, g, plain] = l[0].split("|"), parts: { h: string; items: object[] }[] = [];
  if (!g || !intro) err(`${id}: שורת כותרת`);
  for (const line of l.slice(1)) {
    if (line.startsWith("# ")) { parts.push({ h: line.slice(2), items: [] }); continue; }
    const [ref0, it, x, extra] = line.split("|"); if (!x || extra !== undefined || !parts.length) { err(`${id}: ${line.slice(0, 60)}`); continue; }
    const [ref, how] = ref0.split("~"), m = ref.trim().match(/^(?:([MRNOSE]):)?(.+) (\d+):(\d+)(?::(\d+))?$/); let v: string | null = "", b = "", c = 0, n = 0; const more: { by?: string; r?: string } = {};
    if (ref.trim() !== "-") {
      if (!m) { err(`${id}: מקור ${ref}`); continue; } c = +m[3]; n = +m[4]; b = m[2];
      if (!m[1]) v = plainText(localBook(b)?.[c - 1]?.[n - 1] ?? ""); 
      else if (m[1] === "M") { const tr = tractate(b.replace(/ /g, "_")); v = tr ? clean(mishnahText(tr)[c - 1]?.[n - 1] ?? "") : ""; if (tr) more.r = `${tr.en.replace(/ /g, "_")}.${c}.${n}`; b = ""; }
      else { const r = localComment(`${COM[m[1]][0]} on ${b} ${c}:${n}:${m[5] ?? 1}`); v = clean(String(Array.isArray(r) ? r.join(" ") : r ?? "")); more.by = COM[m[1]][1]; if (!BOOKS.some((q) => q.en === b)) err(`${id}: ספר ${b}`); }
      v = v ? cut(v, how) : null; if (!v) { err(`${id}: אין טקסט ${ref0}`); continue; }
      if (v.length > 1000) err(`${id}: ארוך ${ref0} ${v.length}`);
    }
    parts.at(-1)!.items.push(more.r ? { t: it, b: "", c: 0, n: 0, v, x, ...more } : { t: it, b, c, n, v, x, ...more });
  }
  gates.push({ id, t, sub, intro, g, ...(plain ? { plain: true } : {}), ...(plain === "h" ? { rab: true } : {}), parts });
}
const ids = new Set(gates.map((x) => x.id)); if (ids.size !== gates.length) err("מזהה כפול");
if (bad) { console.log("שגיאות", bad); process.exit(1); }
const out = [...old.filter((x) => !ids.has(x.id)), ...gates];
fs.writeFileSync(file, JSON.stringify(out)); console.log("שערים", out.length, "חדשים", gates.length, "פריטים", gates.flatMap((x) => x.parts.flatMap((p) => p.items)).length);
