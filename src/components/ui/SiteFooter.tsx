"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const COLS: { title: string; links: [string, string][] }[] = [
  { title: "ספרייה", links: [["/library", "כל הספרים"], ["/random", "🎲 הפתע אותי"], ["/search", "חיפוש"], ["/ask", "שאל"]] },
  { title: "לימוד", links: [["/disputes", "מפת המחלוקות"], ["/commentators", "המפרשים"], ["/plans", "תוכניות לימוד"], ["/me", "הלימוד שלי"]] },
  { title: "כלים", links: [["/dictionary", "מילון"], ["/tools", "גימטריה ותאריך עברי"], ["/sheet", "דף מקורות"], ["/offline", "תוכן שמור"]] },
  { title: "האתר", links: [["/about", "אודות"], ["/help", "עזרה"], ["/accessibility", "הצהרת נגישות"], ["/credits", "תודות"], ["/sifrei", "ספרי הקודש"], ["/halacha", "הלכה יומית"], ["/settings", "⚙️ הגדרות"], ["/changelog", "מה חדש"]] },
];

export default function SiteFooter() {
  // מסך הלימוד וההשוואה ממלאים את גובה המסך — בלי כותרת תחתונה
  const path = usePathname() ?? "";
  if (path.startsWith("/study") || path.startsWith("/compare")) return null;
  return (
    <footer data-site-footer className="mt-16 border-t border-line bg-surface/60 print:hidden">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 text-sm sm:grid-cols-4">
        {COLS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="font-bold text-gold">{c.title}</h2>
            <ul className="mt-2 space-y-1">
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
      <p className="pb-6 text-center text-xs text-muted">
        הטקסטים נטענים מ-
        <a href="https://www.sefaria.org" className="underline" target="_blank" rel="noreferrer">
          Sefaria
        </a>{" "}
        · בלי בינה מלאכותית · הנתונים האישיים נשמרים רק בדפדפן ·{" "}
        <a href="/disputes/feed.xml" className="underline">
          RSS
        </a>
      </p>
    </footer>
  );
}
