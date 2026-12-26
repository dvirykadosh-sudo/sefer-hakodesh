"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { createLocalStore } from "@/lib/local-store";
import { motionOk } from "@/lib/motion";
import { settingsStore } from "@/lib/reader";

/** כמה פעמים האצבע נגעה ליד כפתור ולא בו, וכמה פעמים פגעה. קובע את גודל הכפתורים: 0 עד 3 */
export const tapStore = createLocalStore<{ hit: number; miss: number; level: number }>("sefer:tap", { hit: 0, miss: 0, level: 0 });
const PRESS = "a, button, select, input, summary, [role=button], [role=tab], label";

export default function MobileFx() {
  const path = usePathname() ?? "/", s = settingsStore.use(), tap = tapStore.use(), [splash, setSplash] = useState(false), [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  useEffect(() => { const h = document.documentElement; h.toggleAttribute("data-one-hand", !!s.oneHand); if (s.adaptTap !== false && tap.level) h.dataset.tap = String(tap.level); else delete h.dataset.tap; }, [s.oneHand, s.adaptTap, tap.level]);

  // הסרגל מצטמצם לנקודה כשגוללים למטה, ונפתח בגלילה למעלה או בנגיעה
  useEffect(() => {
    const h = document.documentElement; delete h.dataset.dot;
    if (s.dotBar === false || !matchMedia("(max-width: 1023px)").matches) return;
    let y = scrollY, run = 0;
    const on = () => { const d = scrollY - y; y = scrollY; run = Math.sign(d) === Math.sign(run) ? run + d : d; const end = scrollY + innerHeight > h.scrollHeight - 120; if (run > 90 && scrollY > 260 && !end) h.dataset.dot = ""; else if (run < -26 || scrollY < 120 || end) delete h.dataset.dot; };
    const open = (e: MouseEvent) => { if (!("dot" in h.dataset) || !(e.target as Element).closest?.(".tabbar")) return; e.preventDefault(); e.stopPropagation(); delete h.dataset.dot; run = 0; };
    const focus = (e: FocusEvent) => { if ((e.target as Element).closest?.(".tabbar") && (e.target as Element).matches(":focus-visible")) delete h.dataset.dot; };
    addEventListener("scroll", on, { passive: true }); document.addEventListener("click", open, true); addEventListener("focusin", focus);
    return () => { removeEventListener("scroll", on); document.removeEventListener("click", open, true); removeEventListener("focusin", focus); delete h.dataset.dot; };
  }, [path, s.dotBar]);

  // מפספסים כפתורים? הם גדלים
  useEffect(() => {
    if (s.adaptTap === false) return;
    const on = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      const t = e.target as Element, hit = !!t.closest?.(PRESS), near = !hit && [[0, -16], [0, 16], [-16, 0], [16, 0]].some(([x, y]) => { const b = document.elementFromPoint(e.clientX + x, e.clientY + y)?.closest(PRESS); return !!b && b.getBoundingClientRect().height < 60; });
      if (!hit && !near) return;
      tapStore.set((v) => { const n = { ...v, hit: v.hit + (hit ? 1 : 0), miss: v.miss + (near ? 1 : 0) }; if (n.hit + n.miss < 40) return n; const r = n.miss / (n.hit + n.miss); return { hit: 0, miss: 0, level: Math.max(0, Math.min(3, v.level + (r > 0.16 ? 1 : r < 0.02 ? -1 : 0))) }; });
    };
    addEventListener("pointerup", on, { passive: true });
    return () => removeEventListener("pointerup", on);
  }, [s.adaptTap]);

  // הטיית הטלפון מזיזה את הציור שבראש הדף. בלי בקשת הרשאה: במכשיר שדורש אישור, פשוט לא זז
  useEffect(() => {
    if (s.tilt === false || !motionOk() || !matchMedia("(pointer: coarse)").matches) return;
    const h = document.documentElement; let b0: number | null = null, x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const paint = () => { x += (tx - x) * 0.12; y += (ty - y) * 0.12; h.style.setProperty("--tilt-x", x.toFixed(2)); h.style.setProperty("--tilt-y", y.toFixed(2)); raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.05 ? requestAnimationFrame(paint) : 0; };
    const on = (e: DeviceOrientationEvent) => { if (e.gamma === null || e.beta === null || scrollY > 700) return; b0 ??= e.beta; b0 += (e.beta - b0) * 0.01; h.dataset.tilt = ""; tx = Math.max(-1, Math.min(1, e.gamma / 28)); ty = Math.max(-1, Math.min(1, (e.beta - b0) / 24)); raf ||= requestAnimationFrame(paint); };
    addEventListener("deviceorientation", on);
    return () => { removeEventListener("deviceorientation", on); cancelAnimationFrame(raf); delete h.dataset.tilt; };
  }, [s.tilt]);

  // הספר שנפתח: פעם אחת בכל פתיחה של האתר המותקן
  useEffect(() => {
    const app = matchMedia("(display-mode: standalone)").matches || document.documentElement.hasAttribute("data-splash-test");
    try { if (!app || sessionStorage.getItem("sefer:splash") || !motionOk() || location.pathname !== "/") return; sessionStorage.setItem("sefer:splash", "1"); } catch { return; }
    setSplash(true); const t = setTimeout(() => setSplash(false), 1900); return () => clearTimeout(t);
  }, []);

  // האייקון והמניפסט לפי הצבע שנבחר
  useEffect(() => {
    if (!ready) return; const c = s.appIcon ?? "blue", m = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    const want = c === "blue" ? "/manifest.webmanifest" : `/app-manifest/${c}`; if (m && !m.href.endsWith(want)) m.href = want;
    if (c !== "blue") document.querySelectorAll<HTMLLinkElement>('link[rel="apple-touch-icon"]').forEach((a) => (a.href = `/icons/app-${c}-180.png`));
  }, [s.appIcon, ready]);

  return <>{splash && <button type="button" className="spl no-print" aria-label="פתיחת האתר" onClick={() => setSplash(false)} data-splash><span className="spl-b" aria-hidden><i className="spl-p" /><i className="spl-p" /><i className="spl-p" /><i className="spl-c" /></span><b>ספר הקודש</b></button>}{ready && s.oneHand && <OneHand path={path} />}</>;
}

/** יד אחת: תפריט, חיפוש, חזרה ועלייה בהישג האגודל, בכל דף שאין בו סרגל תחתון */
function OneHand({ path }: { path: string }) {
  const [on, setOn] = useState(false), box = useRef<HTMLElement>(null);
  useEffect(() => { const t = setTimeout(() => setOn(!document.querySelector("[data-tabbar], [data-dock]") && !/^\/(screen|embed|display)/.test(path)), 60); return () => clearTimeout(t); }, [path]);
  if (!on) return null;
  const head = (sel: string) => () => { scrollTo({ top: 0 }); document.querySelector<HTMLElement>(sel)?.click(); };
  return <nav ref={box} className="oh no-print" aria-label="כלים בהישג יד" data-one-hand-bar><button type="button" onClick={() => history.back()}><Icon name="next" className="rotate-180" />חזרה</button><button type="button" onClick={head("[data-site-header] [aria-expanded]")}><Icon name="menu" />תפריט</button><button type="button" onClick={() => dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }))}><Icon name="search" />חיפוש</button><button type="button" onClick={() => scrollTo({ top: 0, behavior: "smooth" })}><Icon name="next" className="-rotate-90" />למעלה</button></nav>;
}
