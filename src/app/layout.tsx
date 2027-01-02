import { ART } from "@/data/kid-art";
import type { Metadata, Viewport } from "next";
import DeskFx, { AppTabs } from "@/components/desk/DeskFx";
import DesktopBar from "@/components/desk/DesktopBar";
import Tour from "@/components/desk/Tour";
import MobileFx from "@/components/mobile/MobileFx";
import JsonLd from "@/components/ui/JsonLd";
import { ogImage, SPLASH } from "@/lib/og";
import "./fonts.css";
import "./globals.css";
import "./audio.css";
import "./reading.css";
import "./look.css";
import "./article.css";
import "./siddur.css";
import "./kids.css";
import "./stam.css";
import "./holiday.css";
import "./world.css";
import "./study2.css";
import "./library2.css";
import "./hold.css";
import "./binding.css";
import "./kit.css";
import "./search2.css";
import "./disputes.css";
import "./teach.css";
import "./mobile.css";
import "./desk.css";
import "./glass.css";
import SiteHeader from "@/components/SiteHeader";
import ReminderWatcher from "@/components/progress/ReminderWatcher";
import { SuggestionWatcher } from "@/components/progress/MySuggestions";
import { themeInitScript } from "@/lib/theme-init";
import PwaRegister from "@/components/pwa/PwaRegister";
import { WebVitalsRecorder } from "@/components/pwa/WebVitals";
import SuggestionFlusher from "@/components/pwa/SuggestionFlusher";
import KeyboardHelp from "@/components/KeyboardHelp";
import KitFx from "@/components/kit/KitFx";
import SideMenu from "@/components/kit/SideMenu";
import SureHost from "@/components/kit/SureHost";
import Toaster from "@/components/ui/Toaster";
import SiteFooter from "@/components/ui/SiteFooter";
import ShortcutsHelp from "@/components/ui/ShortcutsHelp";
import FocusBar from "@/components/ui/FocusBar";
import SiteFx from "@/components/ui/SiteFx";
import GlobalPrefs from "@/components/ui/GlobalPrefs";
import WeeklyDisputeNudge from "@/components/disputes/WeeklyDispute";
import FocusTrap from "@/components/ui/FocusTrap";
import BackToTop from "@/components/ui/BackToTop";
import AudioBar from "@/components/ui/AudioBar";
import PageHelp from "@/components/ui/PageHelp";
import TabBar from "@/components/ui/TabBar";
import OnlineStatus from "@/components/ui/OnlineStatus";
import InstallPrompt from "@/components/ui/InstallPrompt";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: { default: "ספר הקודש — ספריית קודש ומפת מחלוקות", template: "%s · ספר הקודש" },
  description: "תנ״ך, משנה, תלמוד בבלי וירושלמי, תוספתא, מדרש, משנה תורה, שולחן ערוך וספרי מוסר ומחשבה — עם המפרשים הקלאסיים ומפת מחלוקות לפי מפרש.",
  metadataBase: new URL(siteUrl()),
  applicationName: "ספר הקודש",
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/icon-48.png", sizes: "48x48" }, { url: "/icon-192.png", sizes: "192x192" }], apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "ספר הקודש", statusBarStyle: "black", startupImage: SPLASH },
  openGraph: { siteName: "ספר הקודש", locale: "he_IL", type: "website", images: [ogImage("home")] },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
  alternates: { types: { "application/rss+xml": [{ url: "/disputes/feed.xml", title: "מפת המחלוקות — RSS" }] } },
};

export const viewport: Viewport = {
  themeColor: "#0f1a34",
  colorScheme: "light dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl" data-theme="night" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preload" href="/fonts/frank-ruhl-libre-hebrew-400.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/ibm-plex-sans-hebrew-hebrew-400.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://www.sefaria.org" />
      </head>
      <body className="min-h-screen">
        <JsonLd data={{
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "ספר הקודש",
              url: siteUrl(),
              inLanguage: "he",
              potentialAction: { "@type": "SearchAction", target: `${siteUrl()}/ask?q={search_term_string}`, "query-input": "required name=search_term_string" },
            }} />
        <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[70] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:font-bold focus:text-bg">
          דילוג לתוכן
        </a>
        <SiteHeader />
        <AppTabs />
        <div id="content">{children}</div>
        <SiteFooter art={{ book: ART.book, menorah: ART.menorah, scales: ART.scales, house: ART.house }} />
        <TabBar />
        <ReminderWatcher />
        <SuggestionWatcher />
        <KeyboardHelp />
        <Toaster />
        <SureHost />
        <KitFx />
        <SideMenu />
        <GlobalPrefs />
        <SiteFx />
        <MobileFx />
        <DeskFx />
        <DesktopBar />
        <Tour />
        <FocusBar />
        <ShortcutsHelp />
        <WeeklyDisputeNudge />
        <FocusTrap />
        <BackToTop />
        <AudioBar />
        <PageHelp />
        <OnlineStatus />
        <InstallPrompt />
        <PwaRegister />
        <SuggestionFlusher />
        <WebVitalsRecorder />
      </body>
    </html>
  );
}
