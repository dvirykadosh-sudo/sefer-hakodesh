"use client";

import ThumbArc from "@/components/kit/ThumbArc";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";

const TABS = [
  { href: "/", label: "בית", icon: "books", on: (p: string) => p === "/" },
  { href: "/week", label: "השבוע", icon: "scroll", on: (p: string) => p === "/week" },
  { href: "/sifrei", label: "ספרים", icon: "book", on: (p: string) => p.startsWith("/sifrei"), main: true },
  { href: "/siddur", label: "סידור", icon: "candle", on: (p: string) => /^\/(siddur|machzor)/.test(p) },
  { href: "/me", label: "שלי", icon: "person", on: (p: string) => p === "/me" },
];
/** בדפי קריאה התחתית שייכת לכלי הקריאה, ולכן הסרגל מופיע רק בדפי בחירה */
const SHOW = /^\/(week|me|plans|library(\/covers)?|calendar|sifrei(\/[a-z]+)?|siddur|machzor(\/[a-z-]+)?|search|disputes|tools|halacha)?$/;

/** סרגל תחתון קבוע בטלפון */
export default function TabBar() {
  const p = usePathname() ?? "/";
  if (!SHOW.test(p)) return null;
  return (
    <nav aria-label="ניווט מהיר" className="tabbar no-print" data-tabbar>
      {TABS.map((t) => {
        const a = <Link key={t.href} href={t.href} className={"main" in t ? "tab-main" : undefined} aria-current={t.on(p) ? "page" : undefined}><Icon name={t.icon} /><span>{t.label}</span></Link>;
        return "main" in t ? <ThumbArc key={t.href}>{a}</ThumbArc> : a;
      })}
    </nav>
  );
}
