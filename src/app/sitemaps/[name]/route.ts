import { siteUrl } from "@/lib/site";
import { SITEMAPS, urlset } from "@/lib/sitemap-data";

export const revalidate = 86400;

/** /sitemaps/main.xml, /sitemaps/study-tanakh.xml ... */
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const name = (await params).name.replace(/\.xml$/, "");
  const list = Object.hasOwn(SITEMAPS, name) ? SITEMAPS[name] : null;
  if (!list) return new Response(null, { status: 404 });
  return new Response(urlset(siteUrl(), await list()), { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
