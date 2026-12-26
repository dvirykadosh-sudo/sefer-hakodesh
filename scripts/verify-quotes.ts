/**
 * בדיקת הציטוטים שנחתכו מהמקור ונשמרו בקבצים, מול המקור עצמו.
 *   npm run verify:quotes            התנ״ך השמור (בלי רשת)
 *   npm run verify:quotes -- --live  גם סוגיות ואגדות, מול Sefaria, בקשה אחת כל 5 שניות
 */
import sugyot from "../src/data/sugyot.json";
import aggadot from "../src/data/aggadot.json";
import sayings from "../src/data/sayings.json";
import { localBook, plainText } from "../src/lib/tanakh-local";
const bare = (s: string) => s.replace(/<[^>]+>/g, "").replace(/[\u0591-\u05c7\u034f]/g, "").replace(/[^א-ת0-9]+/g, " ").trim();
(async () => {
  let bad = 0, n = 0;
  for (const x of sayings as { r: string; p: string }[]) {
    const [b, c, v] = x.r.split("."), t = localBook(b.replace(/_/g, " "))?.[Number(c) - 1]?.[Number(v) - 1]; if (!t) continue; n++;
    if (!bare(plainText(t).replace(/־/g, " ")).includes(bare(x.p.replace(/־/g, " ")))) { bad++; console.log("✗", x.r, x.p); }
  }
  if (process.argv.includes("--live")) for (const x of [...sugyot, ...aggadot] as { r: string; a: string }[]) {
    n++; const r = await fetch(`https://www.sefaria.org/api/v3/texts/${x.r}?version=hebrew`);
    if (!r.ok) { bad++; console.log("✗", x.r, "Sefaria", r.status); await new Promise((z) => setTimeout(z, 30_000)); continue; }
    const t = ((await r.json()) as { versions?: { text: string[] }[] }).versions?.[0]?.text ?? [];
    if (!t.some((s) => bare(s).includes(bare(x.a)))) { bad++; console.log("✗", x.r, x.a); }
    await new Promise((z) => setTimeout(z, 5000));
  }
  console.log(bad ? `${bad} ציטוטים מתוך ${n} אינם תואמים` : `✓ ${n} ציטוטים תואמים למקור`);
  process.exitCode = bad ? 1 : 0;
})();
