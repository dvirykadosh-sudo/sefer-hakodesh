"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import Icon from "@/components/ui/Icon";
import { createLocalStore } from "@/lib/local-store";
import { recentPages } from "@/lib/recent-pages";

const store = createLocalStore<"open" | "slim">("sefer:side", "slim", (r) => (r === "open" ? "open" : "slim"));
const L: [string, string, string][] = [["/", "בית", "home"], ["/library", "ספרייה", "books"], ["/week", "פרשת השבוע", "scroll"], ["/siddur", "סידור", "candle"], ["/daf-yomi", "הדף היומי", "book"], ["/halacha", "הלכה יומית", "scales"], ["/disputes", "מחלוקות", "chat"], ["/kids", "לילדים", "star"], ["/teach", "למורים", "clipboard"], ["/me", "הלימוד שלי", "person"]];
/** תפריט צד קבוע במסכים רחבים מאוד. מתקפל לשורת אייקונים */
export default function SideMenu() {
  const p = usePathname() ?? "/", s = store.use(), off = /^\/(study|compare|display|sifrei\/[a-z0-9]+\/|teach\/(wait|class)|embed|admin)/.test(p) || p === "/", rec = recentPages.use().filter((r) => r.href !== p).slice(0, 4);
  useEffect(() => { const h = document.documentElement; if (off) h.removeAttribute("data-side"); else h.setAttribute("data-side", s); return () => h.removeAttribute("data-side"); }, [off, s]);
  if (off) return null;
  return (
    <nav className="side no-print" data-s={s} aria-label="תפריט צד">
      <button type="button" onClick={() => store.set((x) => (x === "open" ? "slim" : "open"))} aria-expanded={s === "open"} data-side-toggle><Icon name={s === "open" ? "close" : "menu"} /><span>{s === "open" ? "קיפול" : "הרחבה"}</span></button>
      <ul>{L.map(([h, t, i]) => <li key={h}><Link href={h} title={s === "slim" ? t : undefined} aria-label={t} aria-current={h !== "/" && (p === h || p.startsWith(`${h}/`)) ? "page" : undefined}><Icon name={i} /><span>{t}</span></Link></li>)}</ul>
      {s === "open" && rec.length > 0 && <><h2>לאחרונה</h2><ul>{rec.map((r) => <li key={r.href}><Link href={r.href}><span>{r.t}</span></Link></li>)}</ul></>}
    </nav>
  );
}
