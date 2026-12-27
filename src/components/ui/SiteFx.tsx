"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { hebrewDateParts } from "@/lib/lashon";
import { settingsStore } from "@/lib/reader";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || /reduce-motion|motion-gentle|eink/.test(document.documentElement.className);
/** ספר ופרק מתוך כתובת של מסך הלימוד, לכיוון ההחלקה */
const chapter = (p: string) => { const m = decodeURIComponent(p).match(/^\/study\/([^.]+)\.(\d+)([ab]?)/); return m ? { b: m[1], n: Number(m[2]) * 2 + (m[3] === "b" ? 1 : 0) } : null; };

/** מעברים בין דפים, משיכה לרענון, הבזק בהגעה למקום, ועוצמת התנועה */
export default function SiteFx() {
  const path = usePathname() ?? "/", router = useRouter(), s = settingsStore.use();
  const done = useRef<(() => void) | null>(null), pull = useRef<HTMLDivElement>(null), [pulling, setPulling] = useState(false), [toc, setToc] = useState<{ id: string; t: string }[]>([]), [at, setAt] = useState(""), [dusk, setDusk] = useState(0);

  useEffect(() => { done.current?.(); }, [path]);
  // מעבר חלק. אם הדף הבא איטי, לא מחכים לו: אחרי רגע קצר הדף הישן חוזר להיות חי
  useEffect(() => {
    if (!document.startViewTransition) return;
    const on = (e: MouseEvent) => {
      // בטלפון המהירות קודמת: הדף מתחלף ברגע שהוא מוכן, בלי להקפיא את המסך
      if (matchMedia("(pointer: coarse)").matches) return;
      if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || calm()) return;
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      if (!a || a.target || a.hasAttribute("download") || a.origin !== location.origin || a.pathname === location.pathname || /^\/(pdf|api|covers|scenes|disputes\/feed|sitemap|open)/.test(a.pathname) || a.closest("[data-no-vt], [data-unit-article] .sifrei-v")) return;
      const from = chapter(location.pathname), to = chapter(a.pathname), cls = from && to && from.b === to.b ? (to.n > from.n ? "vt-next" : "vt-prev") : "vt-page";
      const html = document.documentElement, img = /^\/(book|sifrei)\//.test(a.pathname) ? a.querySelector<HTMLElement>("img[src*='/covers/']") : null;
      e.preventDefault();
      const href = a.pathname + a.search + a.hash;
      if (img) img.style.viewTransitionName = "cover";
      html.classList.add(cls);
      const vt = document.startViewTransition(() => new Promise<void>((res) => {
        const end = () => { clearTimeout(t); done.current = null; if (img) img.style.viewTransitionName = ""; const hero = img && document.querySelector<HTMLElement>("[data-hero-cover]"); if (hero) hero.style.viewTransitionName = "cover"; res(); };
        const t = setTimeout(end, 200);
        done.current = () => requestAnimationFrame(end);
        router.push(href);
      }));
      vt.ready.catch(() => {}); vt.updateCallbackDone.catch(() => {});
      vt.finished.catch(() => {}).finally(() => { html.classList.remove(cls); document.querySelectorAll<HTMLElement>("[data-hero-cover]").forEach((h) => (h.style.viewTransitionName = "")); });
    };
    addEventListener("click", on, true);
    return () => removeEventListener("click", on, true);
  }, [router]);

  // הדף הבא מתחיל להיטען כבר בנגיעה, לפני שהאצבע עוזבת את המסך
  useEffect(() => {
    const seen = new Map<string, number>();
    const on = (e: PointerEvent) => {
      if (e.button || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      if (!a || a.target || a.hasAttribute("download") || a.origin !== location.origin || a.pathname === location.pathname || /^\/(pdf|api|covers|scenes|admin|random|open|disputes\/feed|sitemap)/.test(a.pathname) || /\.[a-z]{2,4}$/.test(a.pathname)) return;
      const href = a.pathname + a.search, now = Date.now();
      if (now - (seen.get(href) ?? 0) < 120_000) return;
      seen.set(href, now);
      router.prefetch(href, { kind: "full" } as unknown as Parameters<typeof router.prefetch>[1]);
    };
    addEventListener("pointerdown", on, { capture: true, passive: true });
    return () => removeEventListener("pointerdown", on, true);
  }, [router]);

  // חזרה מדף של ספר: הכריכה נוחתת על המקום שלה במדף
  useEffect(() => {
    if (/^\/(book|sifrei)\/[^/]+$/.test(path)) { const k = path; return () => { try { sessionStorage.setItem("sefer:shelf", k); } catch {} }; }
    let k = ""; try { k = sessionStorage.getItem("sefer:shelf") ?? ""; sessionStorage.removeItem("sefer:shelf"); } catch {}
    if (!k || calm()) return;
    const t = setTimeout(() => {
      const c = [...document.querySelectorAll<HTMLElement>("#content a[href]")].find((a) => a.getAttribute("href") === k && a.querySelector(".lb, img[src*='/covers/']"));
      const el = c?.querySelector<HTMLElement>(".lb, img[src*='/covers/']"), r = el?.getBoundingClientRect();
      if (el && r && r.bottom > 0 && r.top < innerHeight) el.animate([{ transform: "perspective(900px) translateY(-34px) rotateY(-24deg) scale(1.16)", filter: "drop-shadow(0 26px 22px rgb(0 0 0 / .45))" }, { transform: "none", filter: "none" }], { duration: 620, easing: "cubic-bezier(.3,.7,.1,1)" });
    }, 320);
    return () => clearTimeout(t);
  }, [path]);

  // הקשה כפולה על מקום ריק בסרגל העליון גוללת לראש הדף
  useEffect(() => {
    let last = 0;
    const on = (e: PointerEvent) => { const t = e.target as HTMLElement; if (!t.closest?.("[data-site-header]") || t.closest("a, button, input, select, [role=dialog], dialog")) return; if (e.timeStamp - last < 420) scrollTo({ top: 0, behavior: calm() ? "auto" : "smooth" }); last = e.timeStamp; };
    addEventListener("pointerup", on);
    return () => removeEventListener("pointerup", on);
  }, []);

  // הגעה לעוגן בדף: גלילה והבזק קצר
  useEffect(() => {
    const flash = () => {
      const el = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      if (!el || calm()) return;
      el.classList.remove("arrive"); void el.offsetWidth; el.classList.add("arrive"); setTimeout(() => el.classList.remove("arrive"), 2000);
    };
    const t = setTimeout(flash, 350);
    addEventListener("hashchange", flash);
    return () => { clearTimeout(t); removeEventListener("hashchange", flash); };
  }, [path]);

  // תוכן הדף בצד, רק בדף ארוך שאין לו תוכן עניינים משלו
  useEffect(() => {
    setToc([]);
    const t = setTimeout(() => {
      const main = document.querySelector("#content main");
      if (!main || innerWidth < 1500 || path === "/" || /^\/(study|compare|sifrei\/|siddur\/|machzor\/|display|settings)/.test(path) || document.querySelector("[data-info-toc], .ur-toc") || document.documentElement.scrollHeight < innerHeight * 3) return;
      const h = [...main.querySelectorAll<HTMLElement>("h2")].filter((x) => x.offsetParent && x.textContent!.trim().length < 60).slice(0, 14);
      if (h.length < 4) return;
      h.forEach((x, i) => { if (!x.id) x.id = `part-${i + 1}`; x.style.scrollMarginTop = "5rem"; });
      setToc(h.map((x) => ({ id: x.id, t: x.textContent!.trim() })));
    }, 700);
    return () => clearTimeout(t);
  }, [path]);
  useEffect(() => {
    if (!toc.length) return;
    let f = 0;
    const on = () => { cancelAnimationFrame(f); f = requestAnimationFrame(() => setAt([...toc].reverse().find((x) => (document.getElementById(x.id)?.getBoundingClientRect().top ?? 1e9) < 160)?.id ?? toc[0].id)); };
    on(); addEventListener("scroll", on, { passive: true });
    return () => { cancelAnimationFrame(f); removeEventListener("scroll", on); };
  }, [toc]);

  // משיכה לרענון באתר המותקן, שבו אין כפתור רענון
  useEffect(() => {
    if (!matchMedia("(display-mode: standalone)").matches || /^\/(study|display)/.test(path)) return;
    let y0 = 0, p = 0;
    const start = (e: TouchEvent) => { y0 = scrollY <= 0 && e.touches.length === 1 && !(e.target as HTMLElement).closest("[role=dialog], canvas, input[type=range]") ? e.touches[0].clientY : 0; };
    const move = (e: TouchEvent) => { if (!y0) return; p = Math.min(1, Math.max(0, (e.touches[0].clientY - y0 - 24) / 130)); setPulling(p > 0); pull.current?.style.setProperty("--p", String(p)); };
    const end = () => { if (y0 && p >= 1) router.refresh(); y0 = 0; p = 0; setPulling(false); };
    addEventListener("touchstart", start, { passive: true }); addEventListener("touchmove", move, { passive: true }); addEventListener("touchend", end);
    return () => { removeEventListener("touchstart", start); removeEventListener("touchmove", move); removeEventListener("touchend", end); };
  }, [path, router]);

  // מי שמבקר הרבה מקבל תנועות קצרות יותר
  useEffect(() => { try { const n = Number(localStorage.getItem("sefer:views") ?? 0) + 1; localStorage.setItem("sefer:views", String(n)); document.documentElement.classList.toggle("fx-fast", n > 150); } catch { /* פרטי */ } }, [path]);
  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle("motion-gentle", s.motionLevel === "gentle"); html.classList.toggle("soft-nikud", !!s.softNikud);
    const h = hebrewDateParts(new Date()); if (h?.monthEn === "Tishri" && (h.day === 9 || h.day === 10)) html.setAttribute("data-day", "kippur");
  }, [s.motionLevel, s.softNikud]);
  // אחרי שש בערב הבהירות יורדת לאט, עד שלוש עשרה וחצי אחוז בעשר
  useEffect(() => {
    if (!s.dusk) return setDusk(0);
    const on = () => { const d = new Date(), h = d.getHours() + d.getMinutes() / 60; setDusk(h < 5 ? 0.135 : h < 18 ? 0 : Math.min(0.135, ((h - 18) / 4) * 0.135)); };
    on(); const t = setInterval(on, 60_000); return () => clearInterval(t);
  }, [s.dusk]);
  useEffect(() => { document.documentElement.toggleAttribute("data-hand-notes", s.handNotes !== false); }, [s.handNotes]);
  // גוון ערב, רק בתוך מצב לילה
  useEffect(() => {
    const on = () => { const h = new Date().getHours(); document.documentElement.toggleAttribute("data-twilight", !!s.twilight && h >= 17 && h < 21); };
    on(); const t = setInterval(on, 60_000); return () => clearInterval(t);
  }, [s.twilight]);
  return (
    <>
      {dusk > 0 && <div className="dusk-veil" aria-hidden style={{ ["--dusk" as string]: dusk }} />}
      <div ref={pull} className="pull" aria-hidden hidden={!pulling}>משחררים לרענון</div>
      {toc.length > 0 && <nav className="rail no-print" aria-label="תוכן הדף" data-rail><small>אתם כאן</small>{toc.map((x) => <a key={x.id} href={`#${x.id}`} aria-current={x.id === at ? "true" : undefined}>{x.t}</a>)}</nav>}
    </>
  );
}
