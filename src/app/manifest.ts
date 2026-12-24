import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ספר הקודש — ספריית קודש ומפת מחלוקות",
    short_name: "ספר הקודש",
    description: "תנ״ך, משנה, תלמוד, תוספתא, מדרש, רמב״ם ושולחן ערוך — עם המפרשים ומפת מחלוקות לפי מפרש.",
    lang: "he",
    dir: "rtl",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["window-controls-overlay", "standalone"],
    id: "/",
    background_color: "#0f1a34",
    theme_color: "#0f1a34",
    categories: ["education", "books"],
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // שיתוף טקסט מאפליקציה אחרת ("שתף ← ספר הקודש") פותח את "שאל" עם הטקסט
    share_target: { action: "/ask", method: "GET", params: { title: "title", text: "q", url: "url" } },
    // web+sefer:Genesis.1 (או מראה מקום בעברית) — פותח את האתר במקום
    protocol_handlers: [{ protocol: "web+sefer", url: "/open?u=%s" }],
    shortcuts: [
      { name: "סידור", url: "/siddur" },
      { name: "מצפן לתפילה", url: "/compass" },
      { name: "שאל", url: "/ask" },
      { name: "כל הספרים", url: "/library" },
      { name: "מפת המחלוקות", url: "/disputes" },
      { name: "הלימוד שלי", url: "/me" },
      { name: "דף מקורות", url: "/sheet" },
      { name: "מילון", url: "/dictionary" },
      { name: "חיפוש", url: "/search" },
      { name: "הגדרות", url: "/settings" },
    ],
  };
}
