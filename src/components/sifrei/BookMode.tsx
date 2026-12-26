"use client";

import { toHebrewNumeral } from "@/lib/refs";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import PageFlip from "@/components/book3d/PageFlip";
import { sifreiPrefs } from "@/lib/sifrei-prefs";
import { entryKey, savePos, sifreiReadStore } from "@/lib/sifrei-reading";

interface Leafs {
  html: string[];
  /** בלוק ראשון בכל עמוד */
  first: number[];
}

/** חותך פסקה בנקודת מילה, בלי לשבור את הקישורים וההדגשות שבתוכה */
function cut(el: HTMLElement, fits: (e: HTMLElement) => boolean): [HTMLElement, HTMLElement] | null {
  const spots: [Text, number][] = [];
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode() as Text | null; n; n = w.nextNode() as Text | null) for (let i = n.data.indexOf(" "); i >= 0; i = n.data.indexOf(" ", i + 1)) spots.push([n, i]);
  if (spots.length < 14) return null;
  const half = (k: number, tail: boolean) => {
    const r = document.createRange();
    r.selectNodeContents(el);
    if (tail) r.setStart(spots[k][0], spots[k][1] + 1);
    else r.setEnd(spots[k][0], spots[k][1]);
    const c = el.cloneNode(false) as HTMLElement;
    c.append(r.cloneContents());
    return c;
  };
  let lo = 6, hi = spots.length - 7, best = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (fits(half(mid, false))) { best = mid; lo = mid + 1; } else hi = mid - 1;
  }
  if (best < 0) return null;
  const a = half(best, false), b = half(best, true);
  a.classList.add("bk-split");
  b.classList.add("bk-cont");
  return [a, b];
}

/** מעמד את המאמרים שעל הדף לעמודים של ספר בגודל נתון */
function paginate(src: HTMLElement[], box: HTMLElement, H: number): Leafs {
  const out: Leafs = { html: [], first: [] };
  let nums: number[] = [];
  let cur = 0;
  box.innerHTML = "";
  const flush = () => {
    const carry: HTMLElement[] = [];
    // כותרת לא נשארת יתומה בתחתית עמוד
    while (box.children.length > 1 && /^H[2-4]$/.test(box.lastElementChild!.tagName)) carry.unshift(box.removeChild(box.lastElementChild!) as HTMLElement);
    if (box.children.length) {
      out.html.push(box.innerHTML);
      out.first.push(nums[0] ?? cur);
    }
    box.innerHTML = "";
    nums = carry.length ? [Number(carry[0].dataset.b ?? cur)] : [];
    box.append(...carry);
  };
  const fits = (e: HTMLElement) => {
    box.append(e);
    const ok = box.scrollHeight <= H;
    e.remove();
    return ok;
  };
  for (const s of src) {
    if (!s.offsetParent) continue; // מה שמוסתר בדף לא נכנס לספר
    let el: HTMLElement | null = s.cloneNode(true) as HTMLElement;
    el.removeAttribute("id");
    el.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id"));
    cur = Number(s.dataset.b ?? cur);
    for (let guard = 0; el && guard < 60; guard++) {
      if (fits(el)) { box.append(el); nums.push(cur); el = null; break; }
      const parts: [HTMLElement, HTMLElement] | null = /^(P|DIV)$/.test(el.tagName) ? cut(el, fits) : null;
      if (parts) { box.append(parts[0]); nums.push(cur); el = parts[1]; }
      else if (!box.children.length) { box.append(el); nums.push(cur); el = null; }
      flush();
    }
  }
  flush();
  return out;
}

/** מצב ספר: הפרק כולו כספר פתוח על שולחן, עם דפדוף תלת-ממדי */
export default function BookMode({ code, unit, title, bookHe, cover, toc, startAt, onClose, track = true }: { code: string; unit: string; title: string; bookHe: string; cover: string | null; toc: { i: number; t: string }[]; startAt: number; onClose: () => void; track?: boolean }) {
  const prefs = sifreiPrefs.use();
  const box = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number; single: boolean } | null>(null);
  const [canFull, setCanFull] = useState(false);
  useEffect(() => { setCanFull(document.fullscreenEnabled); return () => { if (document.fullscreenElement) void document.exitFullscreen(); }; }, []);
  const [leafs, setLeafs] = useState<Leafs | null>(null);
  const [spread, setSpread] = useState(0);
  const anchor = useRef(startAt);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const on = () => {
      // טלפון שוכב: ספר פתוח, עמוד בכל צד
      const flat = innerHeight < 540 && innerWidth > innerHeight * 1.35;
      const single = innerWidth < 820 && !flat;
      const H = innerHeight - (flat ? 58 : single ? 150 : 176);
      const maxW = single ? innerWidth - 40 : Math.min(innerWidth - (flat ? 24 : 150), 1500) / 2;
      const h = Math.max(flat ? 240 : 360, H);
      const w = Math.min(maxW, single ? 620 : h * (flat ? 1.35 : 0.86));
      setSize({ w: Math.round(w), h: Math.round(single ? h : Math.min(h, w * 1.5)), single });
    };
    on();
    addEventListener("resize", on);
    return () => removeEventListener("resize", on);
  }, []);

  useEffect(() => {
    if (!size || !box.current) return;
    let live = true;
    void document.fonts.ready.then(() => {
      if (!live || !box.current) return;
      const src = [...document.querySelectorAll<HTMLElement>("[data-unit-article] [data-b], [data-unit-article] [data-chap]")];
      const l = paginate(src, box.current, box.current.clientHeight);
      box.current.innerHTML = "";
      setLeafs(l);
      let p = 0;
      l.first.forEach((b, i) => { if (b <= anchor.current) p = i + 1; });
      if (anchor.current <= 0) p = 0;
      setSpread(size.single ? p : Math.floor(p / 2));
    });
    return () => { live = false; };
  }, [size, prefs.scale, prefs.font, prefs.leading, prefs.justify, prefs.refs]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focus = document.activeElement as HTMLElement | null;
    root.current?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") closeRef.current(); };
    addEventListener("keydown", esc);
    return () => { document.body.style.overflow = prev; removeEventListener("keydown", esc); focus?.focus(); };
  }, []);

  // חיצי המקלדת מדפדפים מיד עם הפתיחה
  const ready = !!leafs;
  useEffect(() => { if (ready) root.current?.querySelector<HTMLElement>(".pf")?.focus({ preventScroll: true }); }, [ready]);

  const count = (leafs?.html.length ?? 0) + 1;
  const p0 = size?.single ? spread : spread * 2;
  const change = useCallback((s: number) => {
    setSpread(s);
    if (!leafs || !size) return;
    const p = size.single ? s : s * 2;
    anchor.current = p === 0 ? 0 : (leafs.first[p - 1] ?? 0);
    if (!track) return;
    const end = Math.min(leafs.html.length, p + (size.single ? 0 : 1));
    const v = (end / leafs.html.length) * 100;
    if (v > (sifreiReadStore.get().pos[entryKey({ code, unit })] ?? 0)) savePos({ code, unit }, v);
  }, [leafs, size, code, unit, track]);

  const jump = (b: number) => {
    if (!leafs || !size) return;
    let p = 0;
    leafs.first.forEach((f, i) => { if (f <= b) p = i + 1; });
    change(size.single ? p : Math.floor(p / 2));
  };
  const current = useMemo(() => {
    const b = p0 === 0 && !size?.single ? (leafs?.first[0] ?? 0) : (leafs?.first[p0 - 1] ?? 0);
    return [...toc].reverse().find((t) => t.i <= b)?.i ?? toc[0]?.i;
  }, [p0, leafs, toc, size]);

  const page = (i: number) =>
    i === 0 ? (
      <div className="bk-title">
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" draggable={false} />
        )}
        <div>
          <b>{bookHe}</b>
          <strong>{title}</strong>
          <span>לזכרה של חיה רבקה בת שרה ואברהם</span>
          <span>ולרפואת שמעון רפאל בן מילכה</span>
        </div>
      </div>
    ) : (
      <div className="bk-page">
        <div className="bk-head"><span>{bookHe}</span><span>{title}</span></div>
        <div className="bk-text sifrei-prose" dangerouslySetInnerHTML={{ __html: leafs?.html[i - 1] ?? "" }} />
        <div className="bk-num" aria-label={`עמוד ${i}`}><span aria-hidden>{toHebrewNumeral(i)}</span></div>
      </div>
    );

  return (
    <div ref={root} role="dialog" aria-modal="true" aria-label={`${bookHe}, ${title}: מצב ספר`} tabIndex={-1} className="bk" data-book-mode data-kind={track ? undefined : "siddur"} data-refs={prefs.refs ? "on" : "off"}>
      <div className="bk-bar">
        <button type="button" onClick={onClose} className="press bk-btn"><Icon name="close" /> <span className="hidden sm:inline">חזרה לדף</span></button>
        <select aria-label="מעבר למאמר" value={current ?? ""} onChange={(e) => jump(Number(e.target.value))}>
          {toc.map((t) => <option key={t.i} value={t.i}>{t.t}</option>)}
        </select>
        <div className="flex gap-1">
          {canFull && <button type="button" className="press bk-btn hidden sm:block" onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => undefined)}>מסך מלא</button>}
          <button type="button" className="press bk-btn" aria-label="א− הקטנת הטקסט" disabled={prefs.scale <= 0.8} onClick={() => sifreiPrefs.set((s) => ({ ...s, scale: Math.max(0.8, +(s.scale - 0.1).toFixed(2)) }))}>א−</button>
          <button type="button" className="press bk-btn" aria-label="א+ הגדלת הטקסט" disabled={prefs.scale >= 1.6} onClick={() => sifreiPrefs.set((s) => ({ ...s, scale: Math.min(1.6, +(s.scale + 0.1).toFixed(2)) }))}>א+</button>
        </div>
      </div>
      {size && (
        <div className="bk-stage" style={{ width: size.single ? size.w : size.w * 2, "--pf-ratio": (size.single ? size.w : size.w * 2) / size.h } as React.CSSProperties}>
          <div className="bk-measure" aria-hidden inert style={{ width: size.w, height: size.h }}>
            <div className="bk-page"><div className="bk-head">א</div><div ref={box} className="bk-text sifrei-prose" /><div className="bk-num">1</div></div>
          </div>
          {leafs ? <PageFlip key={size.single ? "s" : "d"} count={count} page={page} spread={spread} onSpread={change} single={size.single} speed={760} label={`${bookHe}, ${title}`} /> : <div className="shimmer h-full rounded-lg" style={{ height: size.h }} role="status" aria-label="מסדר את הדפים" />}
        </div>
      )}
      <div className="bk-foot">
        <input type="range" min={0} max={Math.max(0, size?.single ? count - 1 : Math.ceil(count / 2) - 1)} value={spread} onChange={(e) => change(Number(e.target.value))} aria-label="מיקום בספר" aria-valuetext={`עמוד ${p0} מתוך ${count - 1}`} />
        <p role="status">{p0 === 0 ? "פתיחה" : `עמוד ${toHebrewNumeral(p0)}`} מתוך {toHebrewNumeral(count - 1)}</p>
      </div>
    </div>
  );
}
