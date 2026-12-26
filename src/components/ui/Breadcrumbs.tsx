import Link from "next/link";
import { SmartBack } from "@/components/ui/MenuNow";
import JsonLd from "@/components/ui/JsonLd";
import { siteUrl } from "@/lib/site";

/** פירורי לחם — ניווט היררכי, עם נתונים מובנים (BreadcrumbList) */
export default function Breadcrumbs({ items }: { items: { href?: string; label: string }[] }) {
  const all = [{ href: "/", label: "ספרייה" }, ...items];
  return (
    <nav aria-label="פירורי לחם" className="mb-4 text-sm text-muted">
      <JsonLd data={{
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: all.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.label, ...(it.href ? { item: `${siteUrl()}${it.href}` } : {}) })),
          }} />
      <ol className="flex flex-wrap items-center gap-1">
        {all.map((it, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <span aria-hidden>‹</span>}
            {it.href && i < all.length - 1 ? (
              <Link href={it.href} className="hover:text-accent hover:underline">
                {it.label}
              </Link>
            ) : (
              <span aria-current={i === all.length - 1 ? "page" : undefined} className={i === all.length - 1 ? "font-semibold text-ink" : ""}>
                {it.label}
              </span>
            )}
          </li>
        ))}
        <li className="ms-auto"><SmartBack /></li>
      </ol>
    </nav>
  );
}
