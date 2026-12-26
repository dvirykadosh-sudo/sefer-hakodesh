"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { settingsStore } from "@/lib/reader";
import { STUDY_KEYS } from "@/lib/shortcuts";
import { tabsStore } from "@/components/study/StudyEdges";
import { studyHref } from "@/lib/refs";

const Present = dynamic(() => import("./Present"), { ssr: false });
const typing = (t: EventTarget | null) => !!(t as HTMLElement | null)?.closest?.("input, textarea, select, [contenteditable]");
const SITE_KEYS: [string, string][] = [["/", "חיפוש"], ["Ctrl K", "שאל מכל מקום"], ["m", "מצגת מהדף הזה"], ["g ואז h", "דף הבית"], ["g ואז s", "ספרי הקודש"], ["g ואז d", "מחלוקות"], ["g ואז y", "הלכה יומית"], ["?", "כל הקיצורים"]];

export default function DeskFx() {
  const path = usePathname() ?? "/", s = settingsStore.use(), [hint, setHint] = useState(false), [show, setShow] = useState(false);
  useEffect(() => { document.documentElement.toggleAttribute("data-hand", !!s.handCursor); document.documentElement.toggleAttribute("data-tv", !!s.tv); }, [s.handCursor, s.tv]);
  useEffect(() => { setShow(false); setHint(false); }, [path]);
  // מחזיקים Ctrl רגע: רשימת המקשים של הדף מופיעה, ונעלמת כשעוזבים
  useEffect(() => {
    let t = 0; const down = (e: KeyboardEvent) => { clearTimeout(t); if (e.key === "Control" && !e.repeat) t = window.setTimeout(() => setHint(true), 800); else if (e.key !== "Control") setHint(false); }, off = () => { clearTimeout(t); setHint(false); };
    addEventListener("keydown", down); addEventListener("keyup", off); addEventListener("blur", off); addEventListener("pointerdown", off);
    return () => { clearTimeout(t); removeEventListener("keydown", down); removeEventListener("keyup", off); removeEventListener("blur", off); removeEventListener("pointerdown", off); };
  }, []);
  // מצגת מכל דף
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key.toLowerCase() !== "m" && e.key !== "צ" || e.ctrlKey || e.metaKey || e.altKey || typing(e.target) || document.querySelector("dialog[open], [aria-modal=true]") || Object.values(settingsStore.get().keys ?? {}).includes("m") || /^\/(screen|daily\/story|desk|embed)/.test(path)) return; setShow(true); }, ev = () => setShow(true);
    addEventListener("keydown", k); addEventListener("sefer:present", ev); return () => { removeEventListener("keydown", k); removeEventListener("sefer:present", ev); };
  }, [path]);
  const study = path.startsWith("/study"), keys: [string, string][] = study ? [...STUDY_KEYS.map(([k, t]): [string, string] => [s.keys?.[k] ?? k, t]), ["m", "מצגת מהפרק"], ["?", "כל הקיצורים"]] : SITE_KEYS;
  return (
    <>
      {hint && <div className="kh no-print" role="status" data-key-hints><b>{study ? "המקשים במסך הלימוד" : "המקשים באתר"}</b><dl>{keys.map(([k, t]) => <div key={k + t}><dt><kbd>{k}</kbd></dt><dd>{t}</dd></div>)}</dl></div>}
      {show && <Present onClose={() => setShow(false)} />}
      {s.roundLens && <RoundLens path={path} />}
      {s.tv && <TvKeys path={path} />}
    </>
  );
}

/** עדשה עגולה: עותק מוגדל של הדף, שזז עם הסמן או האצבע */
function RoundLens({ path }: { path: string }) {
  const box = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null), zoom = 2, R = 135;
  useEffect(() => {
    const src = document.getElementById("content"), el = box.current!, into = inner.current!; if (!src) return;
    let x = innerWidth / 2, y = innerHeight / 2, t = 0, raf = 0, pairs = new Map<Element, Element>();
    const place = () => { raf = 0; const r = src.getBoundingClientRect(); el.style.translate = `${x - R}px ${y - R}px`; into.style.width = `${r.width}px`; into.style.transform = `translate(${R - (x - r.left) * zoom}px, ${R - (y - r.top) * zoom}px) scale(${zoom})`; };
    const ask = () => { raf ||= requestAnimationFrame(place); };
    const copy = () => {
      const c = src.cloneNode(true) as HTMLElement; c.removeAttribute("id");
      const a = src.querySelectorAll("*"), b = c.querySelectorAll("*"); pairs = new Map();
      a.forEach((o, i) => { const n = b[i]; if (!n) return; if (o.scrollTop || o.scrollLeft || /auto|scroll/.test((o as HTMLElement).className?.toString?.() ?? "")) pairs.set(o, n); if (o instanceof HTMLCanvasElement) try { (n as HTMLCanvasElement).getContext("2d")?.drawImage(o, 0, 0); } catch { /* ציור תלת־ממדי */ } });
      c.querySelectorAll("iframe, video, audio, script").forEach((n) => n.remove());
      for (const n of b) for (const k of ["id", "data-seg", "data-b", "data-ref", "name", "autofocus"]) n.removeAttribute(k);
      c.querySelectorAll("[data-unit-article]").forEach((n) => n.removeAttribute("data-unit-article"));
      into.replaceChildren(c); pairs.forEach((n, o) => { n.scrollTop = o.scrollTop; n.scrollLeft = o.scrollLeft; }); place();
    };
    const later = () => { clearTimeout(t); t = window.setTimeout(copy, 350); };
    const move = (e: PointerEvent) => { x = e.clientX; y = e.pointerType === "touch" ? Math.max(R * 0.6, e.clientY - R * 0.9) : e.clientY; if (e.pointerType === "touch") { const ty = e.clientY; const r = src.getBoundingClientRect(); el.style.translate = `${x - R}px ${y - R}px`; into.style.transform = `translate(${R - (x - r.left) * zoom}px, ${R - (ty - r.top) * zoom}px) scale(${zoom})`; return; } ask(); };
    const scroll = (e: Event) => { const o = e.target as Element, n = pairs.get(o); if (n) { n.scrollTop = o.scrollTop; n.scrollLeft = o.scrollLeft; } else if (o instanceof Element && src.contains(o)) later(); ask(); };
    copy(); const mo = new MutationObserver(later); mo.observe(src, { childList: true, subtree: true, characterData: true });
    addEventListener("pointermove", move, { passive: true }); addEventListener("scroll", scroll, { passive: true, capture: true }); addEventListener("resize", later);
    return () => { mo.disconnect(); clearTimeout(t); cancelAnimationFrame(raf); removeEventListener("pointermove", move); removeEventListener("scroll", scroll, true); removeEventListener("resize", later); into.replaceChildren(); };
  }, [path]);
  return <><div ref={box} className="lensr no-print" aria-hidden inert data-round-lens><div ref={inner} /></div><button type="button" className="lensr-x btn btn-2 no-print" onClick={() => settingsStore.set((x) => ({ ...x, roundLens: false }))}>סגירת הזכוכית</button></>;
}

/** ניווט בחיצים אל הפקד הקרוב באותו כיוון, כמו בשלט */
function TvKeys({ path }: { path: string }) {
  useEffect(() => {
    if (/^\/(screen|daily\/story|desk)/.test(path)) return;
    const SEL = "a[href], button:not(:disabled), select, input:not([type=hidden]), summary, [tabindex='0']";
    const on = (e: KeyboardEvent) => {
      const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key]; if (!d || e.ctrlKey || e.altKey || e.metaKey) return;
      const cur = document.activeElement as HTMLElement | null; if (cur?.matches("select, textarea, input[type=range], input[type=text], input[type=search], input:not([type])") && (d[0] || cur.matches("select, textarea, [type=range]"))) return;
      e.preventDefault(); e.stopImmediatePropagation();
      const root = [...document.querySelectorAll<HTMLElement>("dialog[open], [aria-modal=true]")].pop() ?? document.body, vis = [...root.querySelectorAll<HTMLElement>(SEL)].filter((x) => x !== cur && !x.closest("[inert]") && x.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false && x.getBoundingClientRect().width > 2);
      const c = cur && cur !== document.body && root.contains(cur) ? cur.getBoundingClientRect() : new DOMRect(d[0] < 0 ? innerWidth : innerWidth / 2, 0, 0, 0), cx = c.left + c.width / 2, cy = c.top + c.height / 2;
      let best: HTMLElement | null = null, min = Infinity;
      for (const x of vis) { const r = x.getBoundingClientRect(), dx = r.left + r.width / 2 - cx, dy = r.top + r.height / 2 - cy, along = d[0] ? (d[0] > 0 ? r.left - c.right : c.left - r.right) : d[1] > 0 ? r.top - c.bottom : c.top - r.bottom, fwd = d[0] ? dx * d[0] : dy * d[1]; if (fwd < 4 || along < -Math.min(c.height, r.height, 20)) continue; const off = d[0] ? Math.max(0, Math.max(r.top - c.bottom, c.top - r.bottom)) * 4 + Math.abs(dy) * 0.4 : Math.max(0, Math.max(r.left - c.right, c.left - r.right)) * 1.4 + Math.abs(dx) * 0.25, sc = Math.max(0, along) + off; if (sc < min) { min = sc; best = x; } }
      if (best && (d[0] || min < innerHeight * 1.2)) { best.focus({ focusVisible: true } as FocusOptions); best.scrollIntoView({ block: "center", behavior: "smooth" }); } else if (d[1]) (document.querySelector("[data-study-scroll]") ?? document.scrollingElement)?.scrollBy({ top: d[1] * innerHeight * 0.55, behavior: "smooth" });
    };
    addEventListener("keydown", on, true); return () => removeEventListener("keydown", on, true);
  }, [path]);
  return null;
}

/** בתוכנה ובאתר המותקן במחשב: הספרים הפתוחים כלשוניות, בכל דף ולא רק במסך הלימוד */
export function AppTabs() {
  const path = usePathname() ?? "/", tabs = tabsStore.use(), [on, setOn] = useState(false);
  useEffect(() => { const app = "seferDesktop" in window || document.documentElement.hasAttribute("data-tabs-test") || (matchMedia("(display-mode: standalone), (display-mode: window-controls-overlay)").matches && innerWidth > 1023); setOn(app); if ("seferDesktop" in window) document.documentElement.dataset.desktop = ""; }, []);
  if (!on || !tabs.length || path.startsWith("/study") || /^\/(screen|embed)/.test(path)) return null;
  return <nav className="ot no-print scrollbar-thin" aria-label="ספרים פתוחים" data-app-tabs={tabs.length}><span data-on><Link href={path} aria-current="page">הדף הזה</Link></span>{tabs.map((t) => <span key={t.book}><Link href={studyHref(t.ref)} prefetch={false}>{t.he}</Link><button type="button" aria-label={`סגירת ${t.he}`} onClick={() => tabsStore.set((l) => l.filter((x) => x.book !== t.book))}>×</button></span>)}</nav>;
}
