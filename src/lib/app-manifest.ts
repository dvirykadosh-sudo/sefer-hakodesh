import type { MetadataRoute } from "next";

export const APP_ICONS = ["blue", "gold", "olive", "wine"] as const;
/** הגדרות האתר המותקן. הצבע קובע את האייקון */
export function appManifest(c: (typeof APP_ICONS)[number] = "blue"): MetadataRoute.Manifest {
  const sc = (name: string, url: string, i: string) => ({ name, url, icons: [{ src: `/icons/sc-${i}.png`, sizes: "96x96", type: "image/png" }] });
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
      { src: `/icons/app-${c}-192.png`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `/icons/app-${c}-512.png`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `/icons/app-${c}-mask.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // שיתוף טקסט מאפליקציה אחרת ("שתף ← ספר הקודש") פותח את "שאל" עם הטקסט
    share_target: { action: "/ask", method: "GET", params: { title: "title", text: "q", url: "url" } },
    // web+sefer:Genesis.1 (או מראה מקום בעברית) — פותח את האתר במקום
    protocol_handlers: [{ protocol: "web+sefer", url: "/open?u=%s" }],
    // בטלפון מוצגים הארבעה הראשונים בלחיצה ארוכה על האייקון
    shortcuts: [
      sc("התפילה עכשיו", "/siddur/now", "prayer"),
      sc("תהילים לחולה", "/tehillim/sick", "sick"),
      sc("הלימוד של היום", "/daily/story", "daily"),
      sc("הדף היומי", "/daf-yomi", "daf"),
      sc("שאל", "/ask", "ask"),
      sc("כל הספרים", "/library", "library"),
      sc("מצפן לתפילה", "/compass", "compass"),
      sc("הלימוד שלי", "/me", "me"),
      sc("חיפוש", "/search", "search"),
      sc("מפת המחלוקות", "/disputes", "scales"),
    ],
  };
}
