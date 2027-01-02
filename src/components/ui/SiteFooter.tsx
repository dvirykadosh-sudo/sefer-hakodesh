"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import PageFeedback from "./PageFeedback";

const COLS: { title: string; art: string; links: [string, string][] }[] = [
  { title: "ספרייה", art: "book", links: [["/library", "כל הספרים"], ["/sifrei", "ספרי הקודש"], ["/siddur", "סידור עדות המזרח"], ["/machzor", "מחזור וסליחות"], ["/random", "הפתע אותי"], ["/search", "חיפוש"], ["/ask", "שאל"]] },
  { title: "לימוד", art: "menorah", links: [["/disputes", "מפת המחלוקות"], ["/commentators", "המפרשים"], ["/halacha", "הלכה יומית"], ["/plans", "תוכניות לימוד"], ["/me", "הלימוד שלי"]] },
  { title: "כלים", art: "scales", links: [["/dictionary", "מילון"], ["/compass", "מצפן לתפילה"], ["/tools", "גימטריה ותאריך עברי"], ["/sheet", "דף מקורות"], ["/offline", "תוכן שמור"]] },
  { title: "האתר", art: "house", links: [["/about", "אודות"], ["/help", "עזרה"], ["/guide", "מדריך מאויר"], ["/accessibility", "הצהרת נגישות"], ["/credits", "תודות"], ["/settings", "הגדרות"], ["/changelog", "מה חדש"]] },
];

export default function SiteFooter({ art }: { art: Record<string, string> }) {
  // מסך הלימוד וההשוואה ממלאים את גובה המסך — בלי כותרת תחתונה
  const path = usePathname() ?? "";
  if (path.startsWith("/study") || path.startsWith("/compare")) return null;
  return (
    <footer data-site-footer className="fmap mt-24 overflow-hidden print:hidden">
      <svg className="fmap-land" viewBox="0 0 1200 420" preserveAspectRatio="none" aria-hidden>
        <path d="M0 40q80-34 170-14t180-6 190 10 200-14 210 12 250-10v402H0z" className="fm-g" />
        <path d="M0 40q80-34 170-14t180-6 190 10 200-14 210 12 250-10" className="fm-c" />
        <path d="M676 22q-34 60-6 120t-10 130 16 150M668 22q-34 60-6 120t-10 130 16 150" className="fm-r" />
        {[[330, 70], [900, 62], [330, 330], [905, 340], [60, 350], [1130, 330]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x - 46} ${y + 26}l30-44 18 24 14-16 32 36M${x - 16} ${y - 18}l6 20`} className="fm-m" />)}
      </svg>
      <svg className="fmap-land fmap-w" viewBox="0 0 1200 420" preserveAspectRatio="none" aria-hidden><path className="fmap-way" d="M1125 74Q980 30 830 74T540 74 250 74" /></svg>
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-14 text-sm sm:grid-cols-4">
        {COLS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <span className="fm-p" aria-hidden dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 100 100">${art[c.art]}</svg>` }} />
            <h2 className="font-serif text-2xl font-bold">{c.title}</h2>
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
      <p className="mx-auto max-w-6xl px-4 pb-4 text-center text-sm"><PageFeedback /></p>
      <p className="mx-auto max-w-6xl border-t border-line px-4 py-6 text-xs text-muted">
        האתר חינמי ולא־מסחרי · <a href="/credits" className="underline">מקורות ורישיונות</a> · הטקסטים נטענים מ-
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
