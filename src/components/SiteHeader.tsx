"use client";

import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { filterMenu } from "@/lib/search-utils";
import QuickAsk from "./ask/QuickAsk";
import ThemeSwitcher from "./ThemeSwitcher";
import BrandEmblem from "./ui/BrandEmblem";
import ConnectionDot from "./ui/ConnectionDot";

const NAV = [
  { href: "/", label: "ספרייה", icon: "📚", match: (p: string) => p === "/" },
  {
    href: "/ask",
    label: "שאל",
    icon: "chat",
    match: (p: string) => p.startsWith("/ask"),
  },
  {
    href: "/search",
    label: "חיפוש",
    icon: "🔎",
    match: (p: string) => p.startsWith("/search"),
  },
  {
    href: "/sifrei",
    label: "ספרי הקודש",
    icon: "📖",
    match: (p: string) => p.startsWith("/sifrei"),
  },
  {
    href: "/siddur",
    label: "סידור",
    icon: "candle",
    match: (p: string) => p.startsWith("/siddur") || p.startsWith("/machzor") || p.startsWith("/compass"),
  },
  {
    href: "/study/Berakhot.2a",
    label: "לימוד",
    icon: "📖",
    match: (p: string) => p.startsWith("/study"),
  },
  {
    href: "/disputes",
    label: "מחלוקות",
    icon: "⚖️",
    match: (p: string) => p.startsWith("/disputes"),
  },
  {
    href: "/commentators",
    label: "מפרשים",
    icon: "🕰️",
    match: (p: string) => p.startsWith("/commentators"),
  },
  {
    href: "/me",
    label: "הלימוד שלי",
    icon: "🌱",
    match: (p: string) => p.startsWith("/me") || p.startsWith("/plans"),
  },
];

/** עמודים משניים בתפריט הטלפון, לפי הקבוצות שב-MENU_GROUPS */
const MORE_PAGES = [
  { href: "/start", label: "צעדים ראשונים", icon: "book" },
  { href: "/guide", label: "מדריך מאויר", icon: "❔" },
  { href: "/week", label: "פרשת השבוע", icon: "scroll" },
  { href: "/shabbat", label: "מרכז השבת", icon: "candle" },
  { href: "/holidays", label: "חגים ומועדים", icon: "calendar" },
  { href: "/alon", label: "עלון שבועי לפי גיל", icon: "print" },
  { href: "/stories", label: "סיפור והלכה", icon: "book" },
  { href: "/kids", label: "סיפורי התורה לילדים", icon: "book" },
  { href: "/gates", label: "שערי לימוד", icon: "book" },
  { href: "/shulchan-arukh", label: "ארון ההלכה", icon: "books" },
  { href: "/topics", label: "אנציקלופדיית נושאים", icon: "tag" },
  { href: "/siyum-together", label: "סיום משותף", icon: "people" },
  { href: "/chok", label: "חק לישראל", icon: "book" },
  { href: "/cycles", label: "מחזורי הלימוד", icon: "repeat" },
  { href: "/daily", label: "לימוד לכל זמן ביום", icon: "clock" },
  { href: "/dvar", label: "דבר תורה מוכן", icon: "book" },
  { href: "/mitzvot", label: "תרי״ג מצוות", icon: "scroll" },
  { href: "/maps", label: "מפות התנ״ך", icon: "compass" },
  { href: "/sages", label: "חכמי ישראל", icon: "people" },
  { href: "/teamim", label: "טעמי המקרא", icon: "music" },
  { href: "/remembrance", label: "אזכרה ותפילה לחולה", icon: "candle" },
  { href: "/world/en", label: "English, Français, Español, Русский", icon: "globe" },
  { href: "/timeline", label: "ציר הזמן", icon: "history" },
  { href: "/tehillim", label: "תהילים לפי שם", icon: "heart" },
  { href: "/families", label: "אילנות יוחסין", icon: "tree" },
  { href: "/bar-mitzvah", label: "בר ובת מצווה", icon: "award" },
  { href: "/teach", label: "למורים", icon: "clipboard" },
  { href: "/learn", label: "לתלמידים", icon: "pencil" },
  { href: "/library", label: "כל הספרים", icon: "🗂️" },
  { href: "/compass", label: "מצפן לתפילה", icon: "compass" },
  { href: "/sheet", label: "דף מקורות", icon: "📄" },
  { href: "/sifrei/essays", label: "מפתח המאמרים", icon: "note" },
  { href: "/sifrei/mefarshim", label: "מפתח המפרשים", icon: "people" },
  { href: "/sifrei/marks", label: "הסימונים שלי", icon: "bookmark" },
  { href: "/halacha", label: "הלכה יומית", icon: "⚖️" },
  { href: "/dictionary", label: "מילון", icon: "📘" },
  { href: "/calendar", label: "לוח שנה וזמנים", icon: "🗓️" },
  { href: "/tools", label: "כלים (גימטריה ועוד)", icon: "🧮" },
  { href: "/plans", label: "תוכניות לימוד", icon: "🎯" },
  { href: "/disputes/quiz", label: "חידון מחלוקות", icon: "❓" },
  { href: "/disputes/stats", label: "סטטיסטיקת מחלוקות", icon: "📊" },
  { href: "/random", label: "לימוד אקראי", icon: "🎲" },
  { href: "/offline", label: "שמור לקריאה בלי רשת", icon: "📥" },
  { href: "/settings", label: "הגדרות", icon: "⚙️" },
  { href: "/help", label: "עזרה", icon: "❔" },
  { href: "/changelog", label: "מה חדש", icon: "✨" },
  { href: "/about", label: "אודות", icon: "ℹ️" },
];

const MENU_GROUPS: [string, string[]][] = [
  ["שבת, חג ותפילה", ["/week", "/shabbat", "/holidays", "/tehillim", "/compass", "/remembrance", "/calendar", "/bar-mitzvah"]],
  ["לילדים ולכיתה", ["/kids", "/learn", "/teach", "/alon", "/stories", "/maps", "/families", "/teamim"]],
  ["לימוד יומי", ["/start", "/halacha", "/daily", "/chok", "/cycles", "/plans", "/dvar", "/random"]],
  ["ספרים ועיון", ["/library", "/shulchan-arukh", "/topics", "/gates", "/mitzvot", "/sages", "/timeline", "/dictionary", "/sheet", "/sifrei/essays", "/sifrei/mefarshim", "/disputes/quiz", "/disputes/stats"]],
  ["האתר ואני", ["/sifrei/marks", "/offline", "/siyum-together", "/tools", "/settings", "/world/en", "/guide", "/help", "/changelog", "/about"]],
];

export default function SiteHeader() {
  const router = useRouter();
  const [menuQ, setMenuQ] = useState("");
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  useEffect(() => (setOpen(false), setMenuQ("")), [pathname]);
  const [quickAsk, setQuickAsk] = useState(false);
  const closeQuickAsk = useCallback(() => setQuickAsk(false), []);

  // Ctrl/⌘+K מכל מקום — "שאל"
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        !e.altKey &&
        e.key.toLowerCase() === "k"
      ) {
        e.preventDefault();
        // בעמוד "שאל" — מיקוד בשדה; בכל דף אחר — חלון צף בלי לעזוב את הדף
        if (location.pathname === "/ask")
          document
            .querySelector<HTMLInputElement>('input[aria-label="שאלה לספרייה"]')
            ?.focus();
        else setQuickAsk((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // בטלפון: הכותרת מתחבאת בגלילה למטה וחוזרת בגלילה למעלה — יותר מקום לטקסט.
  // רכיבים דביקים מתחתיה (למשל לשוניות מסך הלימוד) נצמדים ל-var(--hdr).
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        const small = window.innerWidth < 1024;
        if (!small || y < 80) setHidden(false);
        else if (Math.abs(y - last) > 6) setHidden(y > last);
        last = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  useEffect(() => setHidden(false), [pathname]);
  const isHidden = hidden && !open;
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.documentElement.style.setProperty(
      "--hdr",
      isHidden ? "0px" : "3.5rem",
    );
  }, [isHidden]);

  return (
    <>
      <header
        data-site-header
        className={`no-print sticky top-0 z-30 border-b transition-[translate,border-color] duration-200 ${isHidden ? "-translate-y-full" : ""} ${scrolled || open || pathname !== "/" ? "border-line" : "border-transparent"}`}
      >
        <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-4">
          <div className="flex min-w-0 items-center gap-10">
            <Link
              href="/"
              className="group flex items-center gap-2"
              aria-label="ספר הקודש — דף הבית"
            >
              <BrandEmblem size={38} />
              <span className="whitespace-nowrap font-serif text-xl font-bold">
                ספר הקודש
              </span>
            </Link>
            <nav aria-label="ניווט ראשי" className="hidden h-14 items-stretch gap-6 text-[0.95rem] min-[1180px]:flex">
              {NAV.map((n) => {
                const active = n.match(pathname);
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    title={n.href === "/ask" ? "שאל (Ctrl+K)" : undefined}
                    className={`flex items-center whitespace-nowrap border-b-2 pt-0.5 transition-colors ${active ? "border-accent font-semibold text-ink" : "border-transparent text-muted hover:text-ink"}`}
                  >
                    {n.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setQuickAsk(true)}
              aria-label="חיפוש ושאלה מהירה"
              aria-haspopup="dialog"
              title="חיפוש ושאלה (Ctrl+K)"
              className="press flex h-10 w-10 items-center justify-center rounded-lg text-lg text-muted hover:bg-surface-2 hover:text-ink"
            >
              <Icon name="search" />
            </button>
            <Link
              href="/me#bookmarks"
              aria-label="הסימניות שלי"
              title="הסימניות שלי"
              className="press hidden h-10 w-10 items-center justify-center rounded-lg text-lg text-muted hover:bg-surface-2 hover:text-ink sm:flex"
              data-header-bookmarks
            >
              <Icon name="bookmark" />
            </Link>
            <ConnectionDot />
            <ThemeSwitcher />
            <button
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "סגירת התפריט" : "פתיחת התפריט"}
              className="press flex h-10 w-10 items-center justify-center rounded-lg text-xl hover:bg-surface-2 min-[1180px]:hidden"
            >
              <Icon name={open ? "close" : "menu"} />
            </button>
          </div>
        </div>
        {open && (
          <div className="border-t border-line bg-bg p-3 text-sm max-h-[calc(100dvh-3.5rem)] overflow-y-auto min-[1180px]:hidden" data-mobile-menu>
            <form
              role="search"
              aria-label="חיפוש בתפריט"
              onSubmit={(e) => {
                e.preventDefault();
                const q = menuQ.trim();
                if (!q) return;
                const hits = filterMenu([...NAV, ...MORE_PAGES], q);
                router.push(hits.length === 1 ? hits[0].href : `/ask?q=${encodeURIComponent(q)}`);
                setOpen(false);
              }}
              className="mb-3"
            >
              <input
                type="search"
                value={menuQ}
                onChange={(e) => setMenuQ(e.target.value)}
                placeholder="חיפוש בתפריט, או שאלה / מראה מקום…"
                aria-label="חיפוש בתפריט"
                enterKeyHint="go"
                className="w-full rounded-xl border border-line bg-surface px-3 py-2"
                data-menu-search
              />
            </form>
            <nav id="mobile-nav" aria-label="ניווט ראשי">
              {(menuQ.trim() ? [["", filterMenu([...NAV, ...MORE_PAGES], menuQ)] as const] : [["", NAV] as const, ...MENU_GROUPS.map(([h, l]) => [h, l.map((x) => MORE_PAGES.find((p) => p.href === x)!)] as const)]).map(([head, items]) => (
                <div key={head || "main"} data-menu-group>
                  {head && <h2 className="mt-6 px-1 text-sm font-semibold text-muted">{head}</h2>}
                  <ul className="grid sm:grid-cols-2 sm:gap-x-8">
                    {items.map((n) => {
                      const active = "match" in n && typeof n.match === "function" && (n.match as (p: string) => boolean)(pathname);
                      return (
                        <li key={n.href}>
                          <Link
                            href={n.href}
                            aria-current={active ? "page" : undefined}
                            className={`flex min-h-12 items-center gap-3 border-b border-line px-1 text-base ${active ? "font-semibold text-accent" : ""}`}
                            data-menu-item
                          >
                            <Icon name={n.icon} className="text-lg text-muted" />
                            {n.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>
            {menuQ.trim() && (
              <Link href={`/ask?q=${encodeURIComponent(menuQ.trim())}`} className="mt-3 block rounded-xl border border-gold/60 px-3 py-2 text-center text-gold" data-menu-ask>
                לשאול: „{menuQ.trim()}"
              </Link>
            )}
          </div>
        )}
      </header>
      <QuickAsk open={quickAsk} onClose={closeQuickAsk} />
    </>
  );
}
