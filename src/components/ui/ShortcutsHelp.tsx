"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

/** ניווט במקלדת מכל דף: "/" לחיפוש, ו-g ואז אות. הרשימה עצמה מוצגת ב-KeyboardHelp (?) */
export default function ShortcutsHelp() {
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    // במסך הלימוד המקשים / ו-g שייכים לחיפוש בדף ולקפיצה לקטע
    if (pathname.startsWith("/study")) return;
    let g = 0;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target instanceof HTMLElement ? e.target : null;
      if (e.ctrlKey || e.metaKey || e.altKey || t?.closest("input,textarea,select,[contenteditable]")) return;
      if (e.key === "/") {
        e.preventDefault();
        router.push("/search");
        return;
      }
      if (Date.now() - g < 1200) {
        const to = { h: "/", s: "/sifrei", d: "/disputes", y: "/halacha" }[e.key.toLowerCase()];
        g = 0;
        if (to) router.push(to);
        return;
      }
      if (e.key.toLowerCase() === "g") g = Date.now();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router, pathname]);
  return null;
}
