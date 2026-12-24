import { xmlEscape } from "@/lib/dispute-extras";
import { siteUrl } from "@/lib/site";
import { unitEssays } from "@/lib/sifrei-enrich";
import { weekReading } from "@/lib/week-parasha";

export const dynamic = "force-dynamic";

/** RSS של פרשת השבוע: פריט אחד לכל פרשה, עם הכריכה ושמות המאמרים */
export async function GET() {
  const base = siteUrl();
  const { list, haftarah } = await weekReading();
  const items = list.map((w) => {
    const link = `${base}/sifrei/${w.code}/${w.p.id}`;
    const text = `${haftarah ? `הפטרה: ${haftarah.he}. ` : ""}מאמרים: ${unitEssays(w.code, w.p.id).slice(0, 5).map((e) => e.t).join("; ")}`;
    // המזהה כולל את השנה, כדי שאותה פרשה תופיע שוב בשנה הבאה
    return `<item><title>${xmlEscape(`פרשת ${w.p.he}`)}</title><link>${xmlEscape(link)}</link><guid isPermaLink="false">${xmlEscape(`${w.code}-${w.p.id}-${new Date().getFullYear()}`)}</guid><description>${xmlEscape(text)}</description><enclosure url="${xmlEscape(`${base}/og/cov-${w.code}-${w.p.id}.jpg`)}" type="image/jpeg" length="0"/></item>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>ספר הקודש: פרשת השבוע</title><link>${xmlEscape(base)}/week</link><description>פרשת השבוע, ההפטרה והמאמרים</description><language>he</language>${items.join("")}</channel></rss>`, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=1800, s-maxage=3600" },
  });
}
