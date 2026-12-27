// כל דף מול שרת ייצור פעיל: אין 'unsafe-inline', וכל קוד מוטמע מכוסה בטביעת אצבע או ב-nonce. הרצה: npm run check:csp [כתובת]
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
const BASE = process.argv[2] ?? process.env.BASE_URL ?? "http://localhost:3100";
const fixed = Object.keys(JSON.parse(readFileSync(".next/prerender-manifest.json", "utf8")).routes).filter((u) => !/^\/(api|_)|\.(xml|txt|json|webmanifest)$/.test(u));
const live = ["/", "/ask", "/ask?q=%D7%A9%D7%91%D7%AA", "/me", "/daf-yomi", "/study/Genesis.1", "/study/Berakhot.2a", "/book/Isaiah", "/sifrei/gn/noach", "/admin", "/commentators/rashi", "/targum/Genesis/1", "/embed/day", "/no-such-page", "/gates/no-such", "/maps/no-such", "/stories/no-such/slides"];
const all = [...new Set([...fixed, ...live])], bad = []; let i = 0, scripts = 0, longest = 0;
await Promise.all(Array.from({ length: 8 }, async () => {
  while (i < all.length) {
    const u = all[i++];
    try {
      const r = await fetch(BASE + (/%/.test(u) ? u : encodeURI(u))), csp = r.headers.get("content-security-policy") ?? "", html = await r.text(), src = /script-src ([^;]*)/.exec(csp)?.[1] ?? "";
      longest = Math.max(longest, csp.length);
      if (!src || /unsafe/.test(src)) bad.push(`${u}: מדיניות רפויה`);
      const nonce = /'nonce-([^']+)'/.exec(src)?.[1];
      for (const [, a, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
        if (/\ssrc=/i.test(a) || /application\/(ld\+)?json/.test(a)) continue; scripts++;
        if (!(nonce && a.includes(`nonce="${nonce}"`)) && !src.includes(`sha256-${createHash("sha256").update(body, "utf8").digest("base64")}`)) { bad.push(`${u} (${r.status}): קוד חסום: ${body.slice(0, 70)}`); break; }
      }
      if (/<[a-z][^>]*\son(click|load|error)=/i.test(html.replace(/<script[\s\S]*?<\/script>/gi, ""))) bad.push(`${u}: קוד בתוך תגית`);
    } catch (e) { bad.push(`${u}: ${e.message}`); }
  }
}));
for (const b of bad.slice(0, 30)) console.log("✗", b);
console.log(bad.length ? `✗ ${bad.length} ממצאים ב-${all.length} דפים` : `✓ ${all.length} דפים, ${scripts} קטעי קוד, כולם מאושרים. הכותרת הארוכה ביותר: ${longest} תווים`);
process.exit(bad.length ? 1 : 0);
