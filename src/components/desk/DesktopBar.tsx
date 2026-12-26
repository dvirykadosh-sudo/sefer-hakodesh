"use client";

import { useEffect } from "react";
import { useCity } from "@/lib/city-pref";
import { serviceNow } from "@/lib/siddur-day";
import { fmtTime } from "@/lib/zmanim";

type Api = { bar?: (c: string, s: string) => void; next?: (k: string, t: string) => void };
const NAMES: [RegExp, string, string][] = [[/bedtime/, "קריאת שמע שעל המיטה", "bed"], [/shacharit/, "שחרית", "day"], [/mincha|third/, "מנחה", "dusk"], [/arvit|havdalah/, "ערבית", "night"]];
/** בתוכנת Windows בלבד: צבע שורת החלון לפי המראה, וזמן התפילה בשורת המשימות */
export default function DesktopBar() {
  const city = useCity();
  useEffect(() => {
    const api = (window as unknown as { seferDesktop?: Api }).seferDesktop; if (!api?.next) return;
    const h = document.documentElement, hex = (v: string) => { const c = document.createElement("canvas").getContext("2d")!; c.fillStyle = getComputedStyle(h).getPropertyValue(v).trim(); return String(c.fillStyle); };
    const paint = () => { const a = hex("--bg"), b = hex("--ink"); if (/^#[0-9a-f]{6}$/i.test(a + "") && /^#[0-9a-f]{6}$/i.test(b)) api.bar?.(a, b); };
    const tick = () => { const s = serviceNow(new Date(), city), n = NAMES.find(([r]) => r.test(s.id)); if (n) api.next?.(n[2], s.until ? `${n[1]} עד ${fmtTime(s.until, city.tz)}` : n[1]); };
    paint(); tick(); const m = new MutationObserver(paint), t = setInterval(tick, 60_000); m.observe(h, { attributes: true, attributeFilter: ["data-theme", "data-contrast", "class"] });
    return () => { m.disconnect(); clearInterval(t); };
  }, [city]);
  return null;
}
