/**
 * בדיקת קישורים פנימיים: סורק את האתר מדף הבית (BFS), ומוודא שכל קישור פנימי מחזיר סטטוס תקין.
 *   npm run check:links -- http://localhost:3100   [--max 150]
 * מתחיל מדף הבית ומכל הכתובות שב-sitemap.xml (בנתיב שלהן, גם אם הדומיין במפה שונה).
 * דפי לימוד/השוואה (שתלויים ב-Sefaria) נבדקים רק במדגם קטן, כדי שהבדיקה תעבוד גם בלי רשת.
 */
const base = (
  process.argv.slice(2).find((a) => a.startsWith("http")) ??
  "http://localhost:3000"
).replace(/\/$/, "");
const maxArg = process.argv.indexOf("--max");
const MAX = maxArg > 0 ? Number(process.argv[maxArg + 1]) || 150 : 150;
const SAMPLE_ONLY = /^\/(study|compare|book|texts\/[a-z]+)\//;
const SKIP =
  /^\/(api\/|_next\/|admin|random)|\.(png|svg|ico|xml|txt|csv|ics|webmanifest)$/;

export function extractLinks(html: string): string[] {
  const out = new Set<string>();
  for (const m of html.matchAll(/<a\s[^>]*href="([^"#]+)(?:#[^"]*)?"/g)) {
    const href = m[1].replace(/&amp;/g, "&");
    if (href.startsWith("/") && !href.startsWith("//")) out.add(href);
  }
  return [...out];
}

export function sitemapPaths(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => {
      try {
        const u = new URL(m[1].trim());
        return (u.pathname || "/") + u.search;
      } catch {
        return "";
      }
    })
    .filter((p) => p.startsWith("/"));
}

async function main() {
  const queue: { path: string; from: string }[] = [
    { path: "/", from: "(start)" },
  ];
  const seen = new Set<string>(["/"]);
  const sampled = new Map<string, number>();
  /** דפים שתלויים ב-Sefaria — רק 3 מכל סוג */
  const allowSample = (p: string): boolean => {
    const kind = p.split("?")[0].match(SAMPLE_ONLY)?.[1];
    if (!kind) return true;
    const n = sampled.get(kind) ?? 0;
    sampled.set(kind, n + 1);
    return n < 3;
  };
  try {
    const sm = await fetch(base + "/sitemap.xml", {
      signal: AbortSignal.timeout(30_000),
    });
    if (!sm.ok) throw new Error(String(sm.status));
    // sitemap.xml הוא אינדקס: קוראים גם את הקבצים שהוא מפנה אליהם
    const top = sitemapPaths(await sm.text());
    const nested = await Promise.all(
      top.filter((p) => /^\/sitemaps\/.+\.xml$/.test(p)).map(async (p) => {
        const r = await fetch(base + p, { signal: AbortSignal.timeout(30_000) });
        if (!r.ok) throw new Error(`${p}: ${r.status}`);
        return sitemapPaths(await r.text());
      }),
    );
    for (const p of [...top.filter((x) => !x.startsWith("/sitemaps/")), ...nested.flat()])
      if (!seen.has(p) && !SKIP.test(p.split("?")[0]) && allowSample(p)) {
        seen.add(p);
        queue.push({ path: p, from: "sitemap.xml" });
      }
  } catch (e) {
    console.error(`✗ sitemap.xml לא נטען (${(e as Error).message})`);
    process.exit(1);
  }
  const broken: { path: string; status: number | string; from: string }[] = [];
  let checked = 0;
  const timings: { path: string; ms: number }[] = [];
  while (queue.length && checked < MAX) {
    const { path, from } = queue.shift()!;
    checked++;
    let res: Response;
    const t0 = Date.now();
    try {
      res = await fetch(base + path, {
        redirect: "manual",
        signal: AbortSignal.timeout(30_000),
      });
    } catch (e) {
      broken.push({ path, status: (e as Error).name, from });
      continue;
    }
    timings.push({ path, ms: Date.now() - t0 });
    if (res.status >= 400) {
      broken.push({ path, status: res.status, from });
      continue;
    }
    if (
      res.status >= 300 ||
      !(res.headers.get("content-type") ?? "").includes("text/html")
    )
      continue;
    // דף לימוד עונה מיד ומזרים את המפרשים מ-Sefaria; במטמון ריק הגוף עלול להימשך יותר מ-30 שניות.
    // הסטטוס כבר נבדק, ולכן לא מחכים לגוף (הקישורים בו הם לדפי לימוד נוספים, שנבדקים ממילא רק במדגם)
    if (/^\/(study|compare)\//.test(path)) {
      await res.body?.cancel().catch(() => undefined);
      continue;
    }
    for (const link of extractLinks(await res.text())) {
      const p = link.split("?")[0];
      if (SKIP.test(p) || seen.has(link)) continue;
      if (!allowSample(link)) continue;
      seen.add(link);
      queue.push({ path: link, from: path });
    }
  }
  console.log(`נבדקו ${checked} דפים (${seen.size} קישורים ייחודיים נמצאו)`);
  if (timings.length) {
    const sorted = [...timings].sort((a, b) => b.ms - a.ms);
    const avg = Math.round(timings.reduce((n, t) => n + t.ms, 0) / timings.length);
    console.log(`⏱ זמן תגובה ממוצע ${avg}ms · האיטיים ביותר:`);
    for (const t of sorted.slice(0, 5)) console.log(`   ${String(t.ms).padStart(6)}ms  ${decodeURIComponent(t.path)}`);
  }
  if (broken.length) {
    for (const b of broken)
      console.error(`✗ ${b.status} ${b.path}  ← מתוך ${b.from}`);
    process.exit(1);
  }
  console.log("✓ אין קישורים שבורים");
}

if (process.argv[1]?.includes("check-links")) main();
