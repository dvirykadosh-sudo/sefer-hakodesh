"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const COLS: { title: string; links: [string, string][] }[] = [
  { title: "ספרייה", links: [["/library", "כל הספרים"], ["/sifrei", "ספרי הקודש"], ["/siddur", "סידור עדות המזרח"], ["/machzor", "מחזור וסליחות"], ["/random", "הפתע אותי"], ["/search", "חיפוש"], ["/ask", "שאל"]] },
  { title: "לימוד", links: [["/disputes", "מפת המחלוקות"], ["/commentators", "המפרשים"], ["/halacha", "הלכה יומית"], ["/plans", "תוכניות לימוד"], ["/me", "הלימוד שלי"]] },
  { title: "כלים", links: [["/dictionary", "מילון"], ["/compass", "מצפן לתפילה"], ["/tools", "גימטריה ותאריך עברי"], ["/sheet", "דף מקורות"], ["/offline", "תוכן שמור"]] },
  { title: "האתר", links: [["/about", "אודות"], ["/help", "עזרה"], ["/guide", "מדריך מאויר"], ["/accessibility", "הצהרת נגישות"], ["/credits", "תודות"], ["/settings", "הגדרות"], ["/changelog", "מה חדש"]] },
];

export default function SiteFooter() {
  // מסך הלימוד וההשוואה ממלאים את גובה המסך — בלי כותרת תחתונה
  const path = usePathname() ?? "";
  if (path.startsWith("/study") || path.startsWith("/compare")) return null;
  return (
    <footer data-site-footer className="mt-24 bg-surface-2 print:hidden">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-14 text-sm sm:grid-cols-4">
        {COLS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="font-semibold">{c.title}</h2>
            <ul className="mt-3 space-y-2.5">
              {c.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-muted hover:text-accent hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <nav aria-label="שפות נוספות" dir="ltr" className="mx-auto flex max-w-6xl flex-wrap justify-center gap-x-6 px-4 pb-4 text-sm">{[["en", "English"], ["fr", "Français"], ["es", "Español"], ["ru", "Русский"]].map(([l, t]) => <Link key={l} href={`/world/${l}`} lang={l} className="inline-flex min-h-11 items-center text-muted hover:text-accent hover:underline">{t}</Link>)}</nav>
      <p className="mx-auto max-w-6xl border-t border-line px-4 py-6 text-xs text-muted">
        הטקסטים נטענים מ-
        <a href="https://www.sefaria.org" className="underline" target="_blank" rel="noreferrer">
          Sefaria
        </a>{" "}
        · הנתונים האישיים נשמרים רק בדפדפן ·{" "}
        <a href="/disputes/feed.xml" className="underline">
          RSS
        </a>
      </p>
    </footer>
  );
}
