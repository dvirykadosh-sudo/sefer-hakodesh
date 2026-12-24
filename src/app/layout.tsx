import type { Metadata, Viewport } from "next";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import ReminderWatcher from "@/components/progress/ReminderWatcher";
import { SuggestionWatcher } from "@/components/progress/MySuggestions";
import { themeInitScript } from "@/components/ThemeSwitcher";
import PwaRegister from "@/components/pwa/PwaRegister";
import { WebVitalsRecorder } from "@/components/pwa/WebVitals";
import SuggestionFlusher from "@/components/pwa/SuggestionFlusher";
import KeyboardHelp from "@/components/KeyboardHelp";
import Toaster from "@/components/ui/Toaster";
import SiteFooter from "@/components/ui/SiteFooter";
import Onboarding from "@/components/ui/Onboarding";
import ShortcutsHelp from "@/components/ui/ShortcutsHelp";
import FocusBar from "@/components/ui/FocusBar";
import GlobalPrefs from "@/components/ui/GlobalPrefs";
import WeeklyDisputeNudge from "@/components/disputes/WeeklyDispute";
import FocusTrap from "@/components/ui/FocusTrap";
import BackToTop from "@/components/ui/BackToTop";
import OnlineStatus from "@/components/ui/OnlineStatus";
import InstallPrompt from "@/components/ui/InstallPrompt";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: { default: "ספר הקודש — ספריית קודש ומפת מחלוקות", template: "%s · ספר הקודש" },
  description: "תנ״ך, משנה, תלמוד בבלי וירושלמי, תוספתא, מדרש, משנה תורה, שולחן ערוך וספרי מוסר ומחשבה — עם המפרשים הקלאסיים ומפת מחלוקות לפי מפרש.",
  metadataBase: new URL(siteUrl()),
  applicationName: "ספר הקודש",
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", sizes: "192x192" }], apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "ספר הקודש", statusBarStyle: "black" },
  openGraph: { siteName: "ספר הקודש", locale: "he_IL", type: "website" },
  formatDetection: { telephone: false },
  alternates: { types: { "application/rss+xml": [{ url: "/disputes/feed.xml", title: "מפת המחלוקות — RSS" }] } },
};

export const viewport: Viewport = {
  themeColor: "#14100b",
  colorScheme: "dark light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl" data-theme="night" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://www.sefaria.org" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@400;500;700;900&family=Heebo:wght@300;400;500;600;700&family=Noto+Rashi+Hebrew:wght@400;600&family=Noto+Serif+Hebrew:wght@400;600;700&family=David+Libre:wght@400;500;700&display=swap"
        />
      </head>
      <body className="min-h-screen">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "ספר הקודש",
              url: siteUrl(),
              inLanguage: "he",
              potentialAction: { "@type": "SearchAction", target: `${siteUrl()}/ask?q={search_term_string}`, "query-input": "required name=search_term_string" },
            }),
          }}
        />
        <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[70] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:font-bold focus:text-bg">
          דילוג לתוכן
        </a>
        <SiteHeader />
        <div id="content">{children}</div>
        <SiteFooter />
        <ReminderWatcher />
        <SuggestionWatcher />
        <KeyboardHelp />
        <Toaster />
        <GlobalPrefs />
        <FocusBar />
        <Onboarding />
        <ShortcutsHelp />
        <WeeklyDisputeNudge />
        <FocusTrap />
        <BackToTop />
        <OnlineStatus />
        <InstallPrompt />
        <PwaRegister />
        <SuggestionFlusher />
        <WebVitalsRecorder />
      </body>
    </html>
  );
}
