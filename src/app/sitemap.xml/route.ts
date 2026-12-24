import { siteUrl } from "@/lib/site";
import { sitemapIndex } from "@/lib/sitemap-data";

export const revalidate = 86400;
export const GET = () => new Response(sitemapIndex(siteUrl()), { headers: { "Content-Type": "application/xml; charset=utf-8" } });
