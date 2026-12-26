"use client";

import { onToast } from "@/lib/toast";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motionOk } from "@/lib/motion";
import { recentPages } from "@/lib/recent-pages";

const SOURCES: [string, string][] = [["--c-tanakh", "תנ״ך"], ["--c-mishnah", "משנה"], ["--c-bavli", "תלמוד בבלי"], ["--c-yerushalmi", "תלמוד ירושלמי"], ["--c-tosefta", "תוספתא"], ["--c-midrash", "מדרש"], ["--c-halakha", "הלכה"], ["--c-machshava", "מוסר ומחשבה"]];
/** התנהגויות משותפות לכל האתר: הסבר למונח, שביל אור למקלדת, טבלאות ככרטיסים, אקורדיון יחיד, גרירה עם תנופה */
export default function KitFx() {
  const path = usePathname() ?? "/", router = useRouter(), [tip, setTip] = useState<{ t: string; x: number; y: number; up: boolean } | null>(null), [leg, setLeg] = useState(false), [rib, setRib] = useState(0), [back, setBack] = useState<string | null>(null);
  const trail = useRef<HTMLDivElement>(null), peek = useRef<HTMLDivElement>(null), tag = useRef<HTMLDivElement>(null);
  useEffect(() => { setTip(null); setLeg(false); }, [path]);
  // שמירת סימנייה: סרט בד יורד על הדף. והעונה צובעת את הרקע
  useEffect(() => { let t = 0; const off = onToast((m) => { if (m.icon !== "🔖" || !motionOk()) return; clearTimeout(t); setRib(Date.now()); t = window.setTimeout(() => setRib(0), 2200); }); document.documentElement.dataset.quarter = ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"][new Date().getMonth()]; return () => { off(); clearTimeout(t); }; }, []);
  // הסבר קצר למונח
  useEffect(() => {
    const on = (e: MouseEvent) => { const b = (e.target as Element).closest?.<HTMLElement>("[data-term]"); if (!b) return setTip(null); const r = b.getBoundingClientRect(), up = r.top > 170; setTip((t) => (t?.t === b.dataset.term ? null : { t: b.dataset.term!, x: Math.max(150, Math.min(innerWidth - 150, r.left + r.width / 2)), y: up ? r.top - 8 : r.bottom + 8, up })); };
    const off = () => setTip(null), esc = (e: KeyboardEvent) => e.key === "Escape" && setTip(null);
    document.addEventListener("click", on); addEventListener("scroll", off, { passive: true }); addEventListener("keydown", esc);
    return () => { document.removeEventListener("click", on); removeEventListener("scroll", off); removeEventListener("keydown", esc); };
  }, []);
  // שביל אור: המסגרת נעה מהמקום הקודם אל החדש, רק בניווט במקלדת
  useEffect(() => {
    let key = false; const el = trail.current!;
    const k = (e: KeyboardEvent) => { if (e.key === "Tab" || e.key.startsWith("Arrow")) key = true; }, m = () => { key = false; el.dataset.on = ""; };
    const f = (e: FocusEvent) => { const t = e.target as HTMLElement; if (!key || !motionOk() || !t.matches?.(":focus-visible") || t.closest("[role=dialog]")) { el.dataset.on = ""; return; } const r = t.getBoundingClientRect(); if (!r.width || r.width > innerWidth * 0.9) return; Object.assign(el.style, { transform: `translate(${r.left - 5}px, ${r.top - 5}px)`, width: `${r.width + 10}px`, height: `${r.height + 10}px` }); el.dataset.on = "1"; };
    const s = () => { el.dataset.on = ""; };
    addEventListener("keydown", k, true); addEventListener("pointerdown", m); addEventListener("focusin", f); addEventListener("scroll", s, { passive: true });
    return () => { removeEventListener("keydown", k, true); removeEventListener("pointerdown", m); removeEventListener("focusin", f); removeEventListener("scroll", s); };
  }, []);
  // תווית שנשארת גלויה גם אחרי שמתחילים לכתוב בשדה שיש בו רק רמז
  useEffect(() => {
    const el = tag.current!; let cur: HTMLInputElement | null = null;
    const show = () => { if (!cur?.isConnected || !cur.value) { el.hidden = true; return; } const r = cur.getBoundingClientRect(); el.textContent = cur.getAttribute("aria-label") || cur.placeholder; el.hidden = !el.textContent || r.top < 30; el.style.top = `${r.top - 11}px`; el.style.right = `${innerWidth - r.right + 14}px`; };
    const f = (e: FocusEvent) => { const t = e.target as HTMLInputElement; cur = t.matches?.("input[placeholder], textarea[placeholder]") && !t.labels?.length && !t.closest(".kw") ? t : null; show(); }, o = () => { cur = null; el.hidden = true; };
    addEventListener("focusin", f); addEventListener("focusout", o); addEventListener("input", show); addEventListener("scroll", show, true);
    return () => { removeEventListener("focusin", f); removeEventListener("focusout", o); removeEventListener("input", show); removeEventListener("scroll", show, true); };
  }, []);
  // טבלאות מקבלות את שם העמודה בכל תא, וקבוצת ״פתח וסגור״ מקבלת שם משותף
  useEffect(() => {
    const run = () => {
      const main = document.querySelector("#content main"); if (!main) return;
      main.querySelectorAll<HTMLTableElement>("table:not([data-cards]):not([aria-label])").forEach((t) => { const h = [...(t.tHead?.rows[0]?.cells ?? [])].map((c) => c.textContent!.trim()); if (h.length < 3 || h.length > 6 || t.querySelector("[rowspan],[colspan],input,button")) return; t.dataset.cards = ""; for (const b of t.tBodies) for (const r of b.rows) [...r.cells].forEach((c, i) => { if (i) c.dataset.l = h[i]; }); });
      main.querySelectorAll<HTMLElement>("ul, ol, .space-y-3, .space-y-10").forEach((u, i) => { const d = [...u.children].map((c) => (c.tagName === "DETAILS" ? c : c.childElementCount === 1 && c.firstElementChild?.tagName === "DETAILS" ? c.firstElementChild : null)).filter((x): x is HTMLDetailsElement => !!x); if (d.length > 2 && !d.some((x) => x.name) && d.filter((x) => x.open).length < 2) d.forEach((x) => { x.name = `acc-${i}`; }); });
    };
    const a = setTimeout(run, 500), b = setTimeout(run, 2500); return () => { clearTimeout(a); clearTimeout(b); };
  }, [path]);
  // גרירה בעכבר של שורות גלילה: משקל ותנופה
  useEffect(() => {
    let el: HTMLElement | null = null, x = 0, v = 0, moved = 0, raf = 0;
    const row = (t: Element | null): HTMLElement | null => { for (let e = t as HTMLElement | null; e && e !== document.body; e = e.parentElement) if (e.scrollWidth > e.clientWidth + 20 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return e.scrollHeight > e.clientHeight + 40 ? null : e; return null; };
    const d = (e: PointerEvent) => { if (e.pointerType !== "mouse" || e.button || (e.target as Element).closest("input, select, textarea, canvas, [draggable=true], .hb, .mgr")) return; el = row(e.target as Element); x = e.clientX; v = moved = 0; cancelAnimationFrame(raf); };
    const m = (e: PointerEvent) => { if (!el) return; if (!(e.buttons & 1)) { el = null; return; } const dx = e.clientX - x; x = e.clientX; moved += Math.abs(dx); if (moved < 6) return; getSelection()?.removeAllRanges(); el.scrollLeft -= dx; v = v * 0.6 + dx * 0.4; };
    const u = () => { const w = el; el = null; if (!w || moved < 6 || !motionOk()) return; const f = () => { v *= 0.94; w.scrollLeft -= v; if (Math.abs(v) > 0.4) raf = requestAnimationFrame(f); }; f(); };
    const c = (e: MouseEvent) => { if (moved >= 6) { e.preventDefault(); e.stopPropagation(); } moved = 0; }, g = (e: DragEvent) => { if (el) e.preventDefault(); };
    addEventListener("pointerdown", d); addEventListener("pointermove", m); addEventListener("pointerup", u); addEventListener("click", c, true); addEventListener("dragstart", g);
    return () => { cancelAnimationFrame(raf); removeEventListener("pointerdown", d); removeEventListener("pointermove", m); removeEventListener("pointerup", u); removeEventListener("click", c, true); removeEventListener("dragstart", g); };
  }, []);
  // לחיצה ארוכה על מקום ריק בכותרת הדף: מקרא הצבעים
  useEffect(() => {
    let t = 0; const d = (e: PointerEvent) => { if (!(e.target as Element).closest?.("h1, [data-legend]")) return; clearTimeout(t); t = window.setTimeout(() => { getSelection()?.removeAllRanges(); setLeg(true); }, 650); }, u = () => clearTimeout(t);
    addEventListener("pointerdown", d); addEventListener("pointerup", u); addEventListener("pointercancel", u); addEventListener("scroll", u, { passive: true });
    return () => { clearTimeout(t); removeEventListener("pointerdown", d); removeEventListener("pointerup", u); removeEventListener("pointercancel", u); removeEventListener("scroll", u); };
  }, []);
  // החלקה מקצה המסך באתר המותקן, עם הצצה לשם הדף הקודם
  useEffect(() => {
    if (!matchMedia("(display-mode: standalone)").matches && !document.documentElement.hasAttribute("data-edge-test")) return;
    let x0 = 0, y0 = 0, p = 0;
    const s = (e: TouchEvent) => { const q = e.touches[0]; x0 = e.touches.length === 1 && q.clientX > innerWidth - 22 && recentPages.get().some((r) => r.href !== path) ? q.clientX : 0; y0 = q.clientY; p = 0; };
    const m = (e: TouchEvent) => { if (!x0) return; const q = e.touches[0]; if (p === 0 && Math.abs(q.clientY - y0) > 30) { x0 = 0; return; } p = Math.max(0, Math.min(1, (x0 - q.clientX - 10) / 150)); if (p > 0) setBack(recentPages.get().find((r) => r.href !== path)?.t ?? "הדף הקודם"); peek.current?.style.setProperty("--p", String(p)); };
    const u = () => { if (x0 && p >= 0.95) router.back(); x0 = p = 0; setBack(null); };
    addEventListener("touchstart", s, { passive: true }); addEventListener("touchmove", m, { passive: true }); addEventListener("touchend", u);
    return () => { removeEventListener("touchstart", s); removeEventListener("touchmove", m); removeEventListener("touchend", u); };
  }, [path, router]);
  return (
    <div className="no-print">
      <div ref={trail} className="trail" aria-hidden /><div ref={tag} className="f-tag" aria-hidden hidden />
      <div role="status">{tip && <p className="tip" data-up={tip.up || undefined} style={{ left: tip.x, top: tip.y }}>{tip.t}</p>}</div>
      {leg && <button type="button" className="lgd" onClick={() => setLeg(false)} data-legend-box><b>צבעי המקורות</b>{SOURCES.map(([c, t]) => <span key={c}><i style={{ background: `var(${c})` }} />{t}</span>)}</button>}
      {rib > 0 && <i key={rib} className="bm-rib" aria-hidden data-bm-ribbon />}
      <div ref={peek} className="ebk" aria-hidden hidden={!back}><small>חזרה אל</small><b>{back}</b></div>
    </div>
  );
}
