// בדיקות אבטחה מול שרת שרץ במחשב הזה בלבד: כותרות, הרשאות, קלט שבור, גודל, בקשות מאתר אחר והגבלת קצב.
// הרצה:  npm run test:security   (BASE_URL=http://localhost:3100). הסקריפט מסרב לרוץ מול כתובת חיצונית.
import http from "node:http";

const base = new URL(process.env.BASE_URL ?? "http://localhost:3000");
if (!["localhost", "127.0.0.1", "[::1]"].includes(base.hostname)) {
  console.error("הבדיקה מיועדת לשרת מקומי בלבד");
  process.exit(2);
}
const PROD = process.env.EXPECT_DEV !== "1";
/** בקשה גולמית: הנתיב נשלח בדיוק כמו שהוא, גם כשהוא שבור */
const go = (method, path, { headers = {}, body } = {}) =>
  new Promise((ok) => {
    const r = http.request({ host: base.hostname, port: base.port, method, path, headers, timeout: 20_000 }, (x) => {
      let text = "";
      x.setEncoding("utf8");
      x.on("data", (d) => (text += d));
      x.on("end", () => ok({ status: x.statusCode, headers: x.headers, text }));
    });
    r.on("timeout", () => r.destroy(new Error("timeout")));
    r.on("error", (e) => ok({ status: 0, headers: {}, text: e.message }));
    if (body) r.write(body);
    r.end();
  });
let n = 0;
const bad = [];
const is = (name, pass, got = "") => {
  n++;
  if (!pass) bad.push(`${name} ${got}`);
};
const from = (ip, more = {}) => ({ "x-forwarded-for": ip, ...more });

// 1. כותרות הגנה
for (const p of ["/", "/study/Genesis.1", "/api/health", "/admin"]) {
  const { headers: h } = await go("GET", p);
  is(`${p} nosniff`, h["x-content-type-options"] === "nosniff");
  is(`${p} csp`, /object-src 'none'/.test(h["content-security-policy"]) && /base-uri 'self'/.test(h["content-security-policy"]) && !/unsafe-eval/.test(PROD ? h["content-security-policy"] : ""));
  if (PROD) is(`${p} no inline code`, !/unsafe-inline/.test(/script-src ([^;]*)/.exec(h["content-security-policy"])?.[1] ?? "unsafe-inline"));
  is(`${p} framing`, h["x-frame-options"] === "SAMEORIGIN" && /frame-ancestors 'self'/.test(h["content-security-policy"]));
  is(`${p} server name hidden`, !h["x-powered-by"]);
  if (PROD) is(`${p} hsts`, /max-age=\d{8}/.test(h["strict-transport-security"] ?? ""));
}
is("admin not cached", /no-store/.test((await go("GET", "/admin")).headers["cache-control"] ?? ""));

// 2. פעולות עורך בלי כניסה, ועם עוגייה מזויפת
const forged = `__Host-sefer_admin=9999999999.${"0".repeat(64)}; sefer_admin=9999999999.${"0".repeat(64)}`;
if (PROD)
  for (const [m, p] of [["POST", "/api/admin/disputes"], ["PATCH", "/api/admin/disputes"], ["PUT", "/api/admin/disputes"], ["DELETE", "/api/admin/disputes"], ["POST", "/api/admin/disputes/import"], ["POST", "/api/admin/reports/x"], ["GET", "/api/admin/suggestions/export"], ["POST", "/api/admin/suggestions/x"], ["GET", "/api/admin/verify"], ["POST", "/api/admin/verify"]])
    for (const cookie of ["", forged]) {
      const r = await go(m, p, { headers: { ...(cookie ? { cookie } : {}), "content-type": "application/json", ...(m === "GET" ? {} : { "content-length": "2" }) }, body: m === "GET" ? undefined : "{}" });
      is(`${m} ${p} ${cookie ? "forged" : "anonymous"}`, [401, 403, 405].includes(r.status), r.status);
    }

// 3. קבצים פנימיים
for (const p of ["/.env", "/.env.local", "/.git/config", "/package.json", "/prisma/schema.prisma", "/prisma/dev.db", "/dev.db", "/server.js", "/.next/BUILD_ID", "/covers/%2e%2e/%2e%2e/package.json", "/pdf/..%2f..%2fpackage.json", "/content/library/index.json"]) {
  const r = await go("GET", p);
  is(`internal ${p}`, r.status !== 200 && !/"dependencies"|DATABASE_URL|datasource/.test(r.text), r.status);
}

// 4. קלט שבור לא מפיל את השרת, ולא חושף פרטים פנימיים
const broken = ["%25E0", "__proto__", "constructor", "%00", "1.".repeat(1500), "%3Cb%3Emark%3C%2Fb%3E"];
const paths = ["/study/", "/screen/", "/compare/", "/book/", "/commentators/", "/disputes/", "/embed/disputes/", "/sifrei/", "/maps/", "/kids/", "/gates/", "/world/", "/api/text/", "/api/page/", "/api/margins/", "/api/scans/", "/api/versions/", "/api/commentary/", "/api/connections/", "/api/chavruta/", "/sitemaps/"].flatMap((p) => broken.map((b) => p + b));
paths.push(...["open?u=%25E0", "open?u=%E0%A4%A", "open?u=https://www.sefaria.org/%25E0", "api/daily?date=2026-99-99", "api/word?w=%00", "api/lashon?q=%00", "alon?p=constructor", "ask?q=a&q=b", "ask?title=a&title=b", "search?q=a&q=b", "search?corpus=constructor", "halacha?date=%00", "week?date=constructor", "embed/day?show=constructor", "alon?p=a&p=b", "teach?b=x&c=-5", "teach?b=Genesis&c=999", "screen/Genesis.999", "study/Genesis.0", "halacha?date=9999-99-99", "world/en?date=%00", "dvar?p=__proto__&l=%00", "tehillim?name=%00"].map((p) => "/" + p));
let ip = 0;
const queue = [...paths];
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let p; (p = queue.shift()); ) {
    const r = await go("GET", p, { headers: from(`10.1.${ip >> 8}.${ip++ & 255}`) });
    const label = p.length > 60 ? p.slice(0, 60) + "…" : p;
    is(`broken ${label}`, r.status && r.status < 500 && !/data-dgst="\d{5,}"|digest\\?":\\?"\d{5,}/.test(r.text) && !/URIError|PrismaClient|node_modules/.test(r.text), r.status || r.text);
    is(`escaped ${label}`, !r.text.includes("<b>mark</b>"));
  }
}));

// 5. הפניה לא יוצאת מהאתר
for (const u of ["//other.test", "https://other.test", "/%5Cother.test", "%2F%2Fother.test"]) {
  const r = await go("GET", `/open?u=${u}`);
  is(`redirect ${u}`, /^\/(?![/\\])/.test(r.headers.location ?? ""), r.headers.location);
}

// 6. בקשות מאתר אחר, גוף ענק ותוכן לא תקין
for (const p of ["/api/reports", "/api/suggestions", "/api/chavruta", "/api/admin/login", "/api/admin/logout"]) {
  is(`cross-site ${p}`, (await go("POST", p, { headers: from("10.2.0.1", { origin: "https://other.test" }), body: "{}" })).status === 403);
}
for (const [i, body] of ["null", "[]", '"x"', "{", '{"text":5,"password":{},"dispute":[]}', "x".repeat(3_000_000)].entries())
  for (const p of ["/api/lashon", "/api/reports", "/api/suggestions", "/api/chavruta", "/api/chavruta/aaaaaaaa", "/api/disputes/validate"]) {
    const r = await go("POST", p, { headers: from(`10.3.${i}.1`, { "content-type": "application/json" }), body });
    // 0: השרת סגר את החיבור באמצע גוף ענק, וזה בסדר
    is(`body ${p} #${i}`, r.status < 500 || (r.status === 0 && body.length > 1e6), r.status);
  }

// 7. חיפוש ארוך נעצר אצלנו ולא מגיע ל-Sefaria
for (const p of ["/api/search?q=", "/api/resolve?q=", "/api/ask?q="]) is(`long ${p}`, (await go("GET", p + "a%20".repeat(400), { headers: from("10.4.0.1") })).status === 400);
is("url too long", (await go("GET", "/ask?q=" + "a".repeat(9000))).status === 414);

// 8. הגבלת קצב, גם כשמחליפים כתובת בתוך אותה רשת IPv6
const flood = async (path, count, addr) => {
  const out = [];
  for (let i = 0; i < count; i += 20) out.push(...(await Promise.all(Array.from({ length: Math.min(20, count - i) }, (_, k) => go("GET", path, { headers: from(addr(i + k)) })))));
  return out.filter((r) => r.status === 429).length;
};
is("rate limit", (await flood("/api/lashon?q=%D7%91%D7%A8%D7%90", 260, () => "10.5.0.1")) >= 15);
is("rate limit ipv6 network", (await flood("/api/lashon?q=%D7%91%D7%A8%D7%90", 260, (i) => `2001:db8:5:5::${i.toString(16)}`)) >= 15);
is("source limit", (await flood("/api/page/x", 170, () => "10.5.0.3")) >= 15);
is("other visitors unaffected", (await go("GET", "/api/lashon?q=%D7%91%D7%A8%D7%90", { headers: from("10.5.0.9") })).status === 200);

for (const b of bad) console.log(`✗ ${b}`);
console.log(bad.length ? `\n${bad.length} מתוך ${n} נכשלו` : `✓ כל ${n} בדיקות האבטחה עברו`);
process.exit(bad.length ? 1 : 0);
