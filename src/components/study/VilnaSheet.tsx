"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Scan } from "@/lib/sefaria";
import { motionOk } from "@/lib/motion";
import { settingsStore, type ReaderSettings } from "@/lib/reader";

export const SHEET_SIZES = { big: ["גדול", 1080], mid: ["בינוני", 940], pocket: ["כיס", 740] } as const;
const GAP = 16, INF = 90_000;
type Side = "r" | "l" | "m";

/** הדף הישן נשאר מעל החדש, ומתהפך כשהחדש מוכן */
let turning: { el: HTMLElement; dir: 1 | -1; t: number } | null = null;
function armFlip(sheet: HTMLElement, dir: 1 | -1) {
  if (!motionOk() || turning) return;
  const r = sheet.getBoundingClientRect(), el = document.createElement("div");
  el.className = "vs-leaf"; el.inert = true; el.setAttribute("aria-hidden", "true");
  Object.assign(el.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, transformOrigin: dir === 1 ? "100% 50%" : "0% 50%" });
  const c = sheet.cloneNode(true) as HTMLElement; c.style.position = "absolute";
  el.append(c); document.body.append(el);
  turning = { el, dir, t: window.setTimeout(() => { el.remove(); turning = null; }, 7000) };
}
function runFlip() {
  if (!turning) return;
  const { el, dir, t } = turning; turning = null; clearTimeout(t);
  el.animate([{ transform: "perspective(2200px) rotateY(0)", filter: "brightness(1)" }, { transform: `perspective(2200px) rotateY(${dir * 88}deg)`, filter: "brightness(.72)", offset: 0.55, opacity: 1 }, { transform: `perspective(2200px) rotateY(${dir * 150}deg)`, filter: "brightness(.85)", opacity: 0 }], { duration: 950, easing: "cubic-bezier(.45,.05,.4,1)" }).onfinish = () => el.remove();
}

/**
 * הדף בצורת הדפוס: הטקסט במרכז, ושני המפרשים עוטפים אותו.
 * כל טקסט יושב בשכבה משלו, ורווחים צפים חוסמים את המקום של האחרים. את הגבהים מודדים: מי שנגמר ראשון קובע, ואז מודדים שוב את השאר.
 */
export default function VilnaSheet({ urlRef, prev, next, head, right, left, main, below, foot, settings, deps, share }: { urlRef: string; prev?: string | null; next?: string | null; head: ReactNode; right: ReactNode; left: ReactNode; main: ReactNode; below?: ReactNode; foot?: ReactNode; settings: ReaderSettings; deps: string; share: () => void }) {
  const W = SHEET_SIZES[settings.dafSize ?? "mid"][1], s = Math.round(W * (settings.dafCenter ? 1 / (2 + settings.dafCenter) : 0.27));
  const wrap = useRef<HTMLDivElement>(null), sheet = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(0.4), [k, setK] = useState(1), [h, setH] = useState(900);
  const z = fit * k, hasR = !!right, hasL = !!left;

  const lay = useCallback(() => {
    const b = body.current, sh = sheet.current;
    if (!b || !sh) return;
    const rect = b.getBoundingClientRect(), zz = rect.width / b.offsetWidth || 1, w = b.offsetWidth;
    const L = (x: Side) => b.querySelector<HTMLElement>(`[data-layer="${x}"]`);
    const set = (el: Element | null | undefined, hh: number, ww: number) => { if (el instanceof HTMLElement) { el.style.height = `${Math.max(0, hh)}px`; el.style.width = `${ww}px`; } };
    const end = (x: Side) => { const e = L(x)?.querySelector("[data-end]"); return e ? (e.getBoundingClientRect().top - b.getBoundingClientRect().top) / zz : 0; };
    const strip = hasR || hasL ? 104 : 0, half = hasR && hasL ? w / 2 + GAP / 2 : 0;
    const e: Record<Side, number> = { r: hasR ? INF : strip, l: hasL ? INF : strip, m: INF };
    const apply = () => {
      for (const [me, other] of [["r", "l"], ["l", "r"]] as const) {
        const sp = L(me)?.querySelectorAll(":scope > i"); if (!sp) continue;
        set(sp[0], strip, half);
        set(sp[1], e.m - strip, w - s + GAP);
        set(sp[2], e[other] - e.m, half);
      }
      const sp = L("m")!.querySelectorAll(":scope > i");
      set(sp[0], strip, w);
      set(sp[1], hasR ? e.r - strip : 0, hasR ? s + GAP : 0);
      set(sp[2], hasL ? e.l - strip : 0, hasL ? s + GAP : 0);
    };
    const open = new Set<Side>([...(hasR ? ["r" as const] : []), ...(hasL ? ["l" as const] : []), "m"]);
    while (open.size) {
      apply();
      const [x, y] = [...open].map((q) => [q, end(q)] as const).sort((a, c) => a[1] - c[1])[0];
      e[x] = Math.max(strip, y) + 10; open.delete(x);
    }
    apply();
    b.style.height = `${Math.max(e.r, e.l, e.m)}px`;
    setH(sh.offsetHeight);
  }, [hasR, hasL, s]);

  useLayoutEffect(() => { lay(); }, [lay, W, deps, fit]);
  useEffect(() => {
    let live = true;
    void document.fonts.ready.then(() => live && lay());
    const el = wrap.current!, size = () => setFit(Math.min(1.35, el.clientWidth / W));
    size(); const ro = new ResizeObserver(size); ro.observe(el);
    return () => { live = false; ro.disconnect(); };
  }, [W, lay]);

  // דפדוף: לחיצה על הדף הבא או הקודם בכל מקום במסך
  useEffect(() => {
    runFlip();
    const on = (ev: MouseEvent) => {
      const a = (ev.target as Element).closest?.("a[href]"); if (!a || ev.ctrlKey || ev.metaKey || !sheet.current) return;
      const p = decodeURIComponent(new URL((a as HTMLAnchorElement).href).pathname).replace("/study/", "");
      if (p === next) armFlip(sheet.current, 1); else if (p === prev) armFlip(sheet.current, -1);
    };
    document.addEventListener("click", on, true);
    return () => document.removeEventListener("click", on, true);
  }, [urlRef, next, prev]);

  // הגדלה סביב נקודה: בצביטה, ב-Ctrl וגלגלת, ובהקשה כפולה על מפרש
  const zoomAt = useCallback((nk: number, x: number, y: number) => {
    const el = wrap.current!, r = el.getBoundingClientRect();
    setK((old) => {
      const v = Math.min(4, Math.max(1, nk)), q = v / old, sl = el.scrollLeft, px = x - r.right, st = el.scrollTop, py = y - r.top;
      requestAnimationFrame(() => { el.scrollLeft = (sl + px) * q - px; el.scrollTop = (st + py) * q - py; });
      return v;
    });
  }, []);
  const kRef = useRef(k); kRef.current = k;
  useEffect(() => {
    const el = wrap.current!; let d0 = 0, k0 = 1;
    const dist = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const start = (e: TouchEvent) => { if (e.touches.length === 2) { d0 = dist(e.touches); k0 = kRef.current; } };
    const move = (e: TouchEvent) => { if (e.touches.length !== 2 || !d0) return; e.preventDefault(); zoomAt((k0 * dist(e.touches)) / d0, (e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2); };
    const wheel = (e: WheelEvent) => { if (!e.ctrlKey) return; e.preventDefault(); zoomAt(kRef.current * (e.deltaY < 0 ? 1.12 : 0.89), e.clientX, e.clientY); };
    const dbl = (e: MouseEvent) => { if (!(e.target as Element).closest('[data-layer="r"],[data-layer="l"]')) return; e.stopPropagation(); getSelection()?.removeAllRanges(); zoomAt(kRef.current > 1.05 ? 1 : Math.max(1.8, 1.5 / (el.clientWidth / W)), e.clientX, e.clientY); };
    el.addEventListener("touchstart", start, { passive: true }); el.addEventListener("touchmove", move, { passive: false }); el.addEventListener("wheel", wheel, { passive: false }); el.addEventListener("dblclick", dbl);
    return () => { el.removeEventListener("touchstart", start); el.removeEventListener("touchmove", move); el.removeEventListener("wheel", wheel); el.removeEventListener("dblclick", dbl); };
  }, [zoomAt, W]);

  // הצילום המקורי: בשקיפות מעל הטקסט, או כווילון
  const [scan, setScan] = useState<{ src?: string; by?: string; err?: string; curtain: boolean; v: number } | null>(null);
  const loadScan = async () => {
    if (scan) return setScan(null);
    setScan({ curtain: true, v: 50 });
    try {
      const d = (await (await fetch(`/api/scans/${encodeURIComponent(urlRef)}`)).json()) as { scans?: Scan[]; error?: string };
      const f = d.scans?.find((x) => /וילנ|Vilna/i.test(x.title)) ?? d.scans?.[0];
      setScan((c) => c && (f ? { ...c, src: f.image, by: [f.title, f.credit].filter(Boolean).join(", ") } : { ...c, err: d.error ?? "אין צילום של העמוד הזה." }));
    } catch { setScan((c) => c && { ...c, err: "הצילום לא נטען. נסו שוב." }); }
  };
  const print = () => {
    const root = document.documentElement, page = document.createElement("style");
    page.textContent = "@page { size: A4; margin: 10mm; }"; document.head.append(page);
    root.classList.add("print-sheet"); root.style.setProperty("--sheet-z", String(Math.min(715 / W, 1040 / h)));
    addEventListener("afterprint", () => { root.classList.remove("print-sheet"); page.remove(); }, { once: true });
    window.print();
  };
  const set = (p: Partial<ReaderSettings>) => settingsStore.set((x) => ({ ...x, ...p }));
  const paper = settings.dafPaper !== false;
  const layer = (x: Side, node: ReactNode) => node && <div data-layer={x} className={`vs-l vs-${x}`}><i /><i /><i />{node}<div data-end /></div>;
  return (
    <div className="vs-box" data-vilna={h}>
      <div className="vs-bar no-print">
        <span role="group" aria-label="גודל הדף">{Object.entries(SHEET_SIZES).map(([id, [t]]) => <button key={id} type="button" aria-pressed={(settings.dafSize ?? "mid") === id} onClick={() => set({ dafSize: id as keyof typeof SHEET_SIZES })}>{t}</button>)}</span>
        <span role="group" aria-label="הגדלה"><button type="button" aria-label="הקטנה" onClick={() => setK((v) => Math.max(1, v / 1.25))}>−</button><button type="button" aria-label="הגדלה" onClick={() => setK((v) => Math.min(4, v * 1.25))}>+</button></span>
        <button type="button" aria-pressed={paper} onClick={() => set({ dafPaper: !paper })}>נייר ישן</button>
        <button type="button" aria-pressed={!!settings.dafLines} onClick={() => set({ dafLines: !settings.dafLines })}>מספרי שורות</button>
        <button type="button" aria-pressed={!!scan} onClick={() => void loadScan()} data-scan-over>הצילום המקורי</button>
        <button type="button" onClick={print} data-sheet-print>הדפסה</button>
        <button type="button" onClick={share} data-sheet-share>תמונה לשיתוף</button>
      </div>
      {scan && <div className="vs-scan no-print" data-scan-bar>
        {scan.err ? <p role="alert">{scan.err}</p> : !scan.src ? <p role="status">טוען צילום…</p> : <>
          <span role="group" aria-label="איך להציג"><button type="button" aria-pressed={scan.curtain} onClick={() => setScan({ ...scan, curtain: true })}>וילון</button><button type="button" aria-pressed={!scan.curtain} onClick={() => setScan({ ...scan, curtain: false })}>שקיפות</button></span>
          <label>טקסט <input type="range" min={0} max={100} value={scan.v} onChange={(e) => setScan({ ...scan, v: +e.target.value })} aria-label="מהטקסט אל הצילום" /> צילום</label>
          <small>{scan.by}, מתוך Sefaria</small>
        </>}
      </div>}
      <div ref={wrap} className="vs-wrap" data-zoomed={k > 1.02 ? "" : undefined} tabIndex={k > 1.02 ? 0 : undefined} role={k > 1.02 ? "group" : undefined} aria-label={k > 1.02 ? "הדף המוגדל, אפשר לגלול לכל צד" : undefined}>
        <div className="vs-size" style={{ width: W * z, height: h * z }}>
          <div ref={sheet} className={`vs ${paper ? "vs-paper" : ""}`} style={{ width: W, transform: `scale(${z})` }}>
            {head}
            <div ref={body} className="vs-body">{layer("m", main)}{layer("r", right)}{layer("l", left)}</div>
            {below}{foot}
            {scan?.src && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={scan.src} alt="צילום הדף המקורי" className="vs-img no-print" style={scan.curtain ? { clipPath: `inset(0 0 0 ${100 - scan.v}%)` } : { opacity: scan.v / 100 }} onError={() => setScan({ ...scan, src: undefined, err: "הצילום לא נטען. נסו שוב." })} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
