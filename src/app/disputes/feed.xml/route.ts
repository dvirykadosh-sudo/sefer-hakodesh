import { getAllDisputes } from "@/lib/disputes-server";
import { disputesToRss } from "@/lib/dispute-extras";
import { siteUrl } from "@/lib/site";

/** RSS של מפת המחלוקות — החדשות קודם */
export async function GET() {
  const list = (await getAllDisputes()).sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  return new Response(disputesToRss(list, siteUrl()), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=900, s-maxage=1800" },
  });
}
