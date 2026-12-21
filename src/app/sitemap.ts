import type { MetadataRoute } from "next";
import { BOOKS, bookUnits } from "@/lib/catalog";
import { studyHref } from "@/lib/refs";
import { siteUrl } from "@/lib/site";
import { getAllDisputes, getCommentatorList } from "@/lib/disputes-server";
import { bookUrlTitle } from "@/lib/catalog";
import { getBook, getIndex, unitList } from "@/lib/sifrei";

// מפת אתר: דפי הבית, וכל פרק/דף בספרייה (בסדר הספרייה). Google מגבילה ל-50,000 כתובות לקובץ.
export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const fixed = ["", "/ask", "/search", "/disputes", "/commentators", "/plans", "/library", "/dictionary", "/tools", "/calendar", "/about", "/help", "/accessibility", "/credits", "/sifrei", "/sifrei/pdf", "/halacha", "/halacha/month"].map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p ? 0.8 : 1 }));
  const commentators = await getCommentatorList()
    .then((list) => list.map((c) => ({ url: `${base}/commentators/${encodeURIComponent(c.slug)}`, changeFrequency: "monthly" as const, priority: 0.6 })))
    .catch(() => []);
  const disputes = await getAllDisputes()
    .then((list) => list.map((d) => ({ url: `${base}/disputes/${encodeURIComponent(d.id)}`, changeFrequency: "monthly" as const, priority: 0.7 })))
    .catch(() => []);
  const books = BOOKS.map((b) => ({ url: `${base}/book/${bookUrlTitle(b)}`, changeFrequency: "monthly" as const, priority: 0.6 }));
  const units = BOOKS.flatMap((b) => bookUnits(b))
    .slice(0, 49_000)
    .map((u) => ({ url: `${base}${studyHref(u)}`, changeFrequency: "yearly" as const, priority: 0.5 }));
  const sifrei = (getIndex()?.sections.flatMap((s) => s.books) ?? []).flatMap((sb) => {
    const bk = getBook(sb.code);
    return [{ url: `${base}/sifrei/${sb.code}`, changeFrequency: "monthly" as const, priority: 0.6 }, ...(bk ? unitList(bk).map((u) => ({ url: `${base}/sifrei/${sb.code}/${u.id}`, changeFrequency: "monthly" as const, priority: 0.5 })) : [])];
  });
  return [...fixed, ...sifrei, ...disputes, ...books, ...commentators, ...units].slice(0, 50_000);
}
