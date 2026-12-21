"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { filterMenu } from "@/lib/search-utils";
import QuickAsk from "./ask/QuickAsk";
import ThemeSwitcher from "./ThemeSwitcher";
import ConnectionDot from "./ui/ConnectionDot";

const NAV = [
  { href: "/", label: "ספרייה", icon: "📚", match: (p: string) => p === "/" },
  {
    href: "/ask",
    label: "שאל",
    icon: "✦",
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
  {
    href: "/sheet",
    label: "דף מקורות",
    icon: "📄",
    match: (p: string) => p.startsWith("/sheet"),
  },
];

/** עמודים משניים — מופיעים בתפריט הטלפון רק בחיפוש בתוכו */
const MORE_PAGES = [
  { href: "/library", label: "כל הספרים", icon: "🗂️" },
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
        className={`no-print sticky top-0 z-30 border-b border-gold/25 bg-bg/85 backdrop-blur-md transition-transform duration-300 ${isHidden ? "-translate-y-full" : ""} ${scrolled ? "hdr-scrolled" : ""}`}
      >
        <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-4">
          <div className="flex min-w-0 items-center gap-6">
            <Link
              href="/"
              className="group flex items-center gap-2"
              aria-label="ספר הקודש — דף הבית"
            >
              <span className="seal animate-wiggle relative flex h-9 w-9 items-center justify-center rounded-full font-serif text-lg font-black transition-transform group-hover:scale-110 group-hover:-rotate-6">
                ס
                <span className="absolute -end-1 -top-1 text-[10px] transition-transform group-hover:scale-125">
                  ✨
                </span>
              </span>
              <span className="gilt whitespace-nowrap font-serif text-lg font-black tracking-tight sm:text-xl">
                ספר הקודש
              </span>
            </Link>
            <nav
              aria-label="ניווט ראשי"
              className="hidden items-center gap-1 text-sm xl:flex"
            >
              {NAV.map((n) => {
                const active = n.match(pathname);
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    title={n.href === "/ask" ? "שאל (Ctrl+K)" : undefined}
                    className={`group flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 transition ${active ? "bg-accent-soft font-semibold text-accent" : "text-muted hover:bg-surface-2 hover:text-ink"}`}
                  >
                    <span className="transition-transform group-hover:-translate-y-0.5 group-hover:scale-125">
                      {n.icon}
                    </span>
                    {n.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/me#bookmarks"
              aria-label="הסימניות שלי"
              title="הסימניות שלי"
              className="press flex h-9 w-9 items-center justify-center rounded-xl border border-line text-base hover:border-accent"
              data-header-bookmarks
            >
              🔖
            </Link>
            <ConnectionDot />
            <ThemeSwitcher />
            <button
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "סגירת התפריט" : "פתיחת התפריט"}
              className="press flex h-9 w-9 items-center justify-center rounded-xl border border-line text-lg xl:hidden"
            >
              {open ? "✕" : "☰"}
            </button>
          </div>
        </div>
        {open && (
          <div className="border-t border-line bg-bg p-3 text-sm xl:hidden" data-mobile-menu>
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
            <nav id="mobile-nav" aria-label="ניווט ראשי" className="animate-pop grid grid-cols-3 gap-2 sm:grid-cols-4">
              {(menuQ.trim() ? filterMenu([...NAV, ...MORE_PAGES], menuQ) : NAV).map((n) => {
                const active = "match" in n && typeof n.match === "function" && (n.match as (p: string) => boolean)(pathname);
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex flex-col items-center gap-1 rounded-2xl border py-3 text-center ${active ? "border-gold bg-accent-soft font-semibold text-gold shadow-[0_0_0_1px_var(--gold)]" : "border-line bg-surface"}`}
                    data-menu-item
                  >
                    <span className="text-xl">{n.icon}</span>
                    {n.label}
                  </Link>
                );
              })}
            </nav>
            {menuQ.trim() && (
              <Link href={`/ask?q=${encodeURIComponent(menuQ.trim())}`} className="mt-3 block rounded-xl border border-dashed border-gold/60 px-3 py-2 text-center text-gold" data-menu-ask>
                ✦ לשאול: „{menuQ.trim()}"
              </Link>
            )}
          </div>
        )}
      </header>
      <QuickAsk open={quickAsk} onClose={closeQuickAsk} />
    </>
  );
}
