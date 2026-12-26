"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import InfoDialog from "@/components/ui/InfoDialog";
import { settingsStore, type ReaderSettings } from "@/lib/reader";

type Seg = { n: number; label: string; html: string };
export const PLACES: Record<string, [string, string]> = { library: ["בית מדרש", "library-shelf"], kotel: ["הכותל", "kotel"], desert: ["מדבר וכוכבים", "tents"], cave: ["צפת בלילה", "tzfat"] };

/** המחלקות של אזור הקריאה לפי ההגדרות */
export const modeClass = (s: ReaderSettings) => [s.marginNums && "rm-margin", s.rowTint && "rm-rows", s.lens === "attention" && "rm-attention", s.glow && "rm-glow", s.sun && "rm-sun", s.place && PLACES[s.place] && "rm-place"].filter(Boolean).join(" ");
export const modeStyle = (s: ReaderSettings) => (s.place && PLACES[s.place] ? { ["--place" as string]: `url(/scenes/${PLACES[s.place][1]}.webp)` } : {});

/** בחירת מצב הקריאה, ומה שרץ ברקע: נר, מפת הפרק, הסתרת כפתורים, גלילה עצמית וטעינה מוקדמת */
export default function ReadingModes({ segments, segment, onSegment, seen, nextHref, heRef }: { segments: Seg[]; segment: number; onSegment: (n: number) => void; seen: Set<number>; nextHref?: string; heRef: string }) {
  const s = settingsStore.use(), router = useRouter();
  const [open, setOpen] = useState(false), [solo, setSolo] = useState(false), [roll, setRoll] = useState(0);
  const candle = useRef<HTMLDivElement>(null), [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const set = (p: Partial<ReaderSettings>) => settingsStore.set((x) => ({ ...x, ...p }));

  // הפרק הבא נטען מראש אחרי חצי מהקריאה
  useEffect(() => { if (nextHref && !s.dataSaver && segment > segments.length / 2) router.prefetch(nextHref); }, [nextHref, segment, segments.length, router, s.dataSaver]);
  // אור הנר עוקב אחרי העכבר או האצבע
  useEffect(() => {
    if (s.lens !== "candle") return;
    const on = (e: PointerEvent) => { candle.current?.style.setProperty("--cx", `${e.clientX}px`); candle.current?.style.setProperty("--cy", `${e.clientY}px`); };
    addEventListener("pointermove", on, { passive: true }); addEventListener("pointerdown", on, { passive: true });
    return () => { removeEventListener("pointermove", on); removeEventListener("pointerdown", on); };
  }, [s.lens]);
  // אחרי שלוש שניות בלי תנועה הכפתורים נעלמים
  useEffect(() => {
    if (!s.autoHide) return;
    const html = document.documentElement; let t = 0;
    const wake = () => { html.classList.remove("rm-hide"); clearTimeout(t); t = window.setTimeout(() => html.classList.add("rm-hide"), 3000); };
    const ev = ["pointermove", "pointerdown", "keydown"] as const;
    wake(); ev.forEach((e) => addEventListener(e, wake, { passive: true }));
    return () => { clearTimeout(t); html.classList.remove("rm-hide"); ev.forEach((e) => removeEventListener(e, wake)); };
  }, [s.autoHide]);
  // גלילה עצמית, שנעצרת בכל נגיעה
  useEffect(() => {
    if (!roll) return;
    const el = document.querySelector<HTMLElement>("[data-study-scroll]") ?? document.scrollingElement as HTMLElement; let f = 0, last = performance.now(), y = el.scrollTop;
    const step = (now: number) => { y += ((now - last) / 1000) * roll; last = now; el.scrollTop = y; if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) return setRoll(0); f = requestAnimationFrame(step); };
    const stop = () => setRoll(0);
    f = requestAnimationFrame(step); addEventListener("wheel", stop, { passive: true }); addEventListener("touchstart", stop, { passive: true }); addEventListener("keydown", stop);
    return () => { cancelAnimationFrame(f); removeEventListener("wheel", stop); removeEventListener("touchstart", stop); removeEventListener("keydown", stop); };
  }, [roll]);

  const Pick = ({ on, t, d, go }: { on: boolean; t: string; d: string; go: () => void }) => <button type="button" aria-pressed={on} onClick={go}><b>{t}</b><small>{d}</small></button>;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className="press min-h-9 rounded-lg px-3 text-sm font-semibold text-muted hover:bg-surface-2 hover:text-ink" data-modes>מצבי קריאה</button>
      {ready && createPortal(<>
      {s.lens === "candle" && <div ref={candle} className="rm-candle no-print" aria-hidden data-candle />}
      {s.minimap && segments.length > 3 && <nav className="rm-mini no-print" aria-label="מפת הפרק" data-minimap>{segments.map((x) => <button key={x.n} type="button" tabIndex={-1} style={{ flexGrow: Math.max(1, x.html.length / 60) }} className={x.n === segment ? "on" : seen.has(x.n) ? "seen" : ""} aria-label={`אל ${x.label}`} onClick={() => onSegment(x.n)} />)}</nav>}
      {solo && <Solo segments={segments} start={segment} heRef={heRef} onClose={(n) => { setSolo(false); onSegment(n); }} />}
      </>, document.body)}
      {open && (
        <InfoDialog title="מצבי קריאה" onClose={() => setOpen(false)} wide>
          <h3 className="mb-2 font-semibold">מה רואים</h3>
          <div className="rm-pick">
            <Pick on={false} t="רק אני והפסוק" d="פסוק אחד במסך מלא. גוללים לבא." go={() => { setOpen(false); setSolo(true); }} />
            <Pick on={s.lens === "attention"} t="פסוק אחד גלוי" d="כל השאר מוחשך, לריכוז." go={() => set({ lens: s.lens === "attention" ? undefined : "attention" })} />
            <Pick on={s.lens === "candle"} t="אור נר" d="רק האזור שמתחת ליד מואר." go={() => set({ lens: s.lens === "candle" ? undefined : "candle" })} />
            <Pick on={!!s.living} t="מפרשים בשוליים" d="שני מפרשים חיים משני צדי הטקסט. במחשב." go={() => set({ living: !s.living })} />
            <Pick on={!!s.talk} t="גמרא כשיחה" d="שם הדובר בצד, שאלה ותשובה בהזחה, ותרשים." go={() => set({ talk: !s.talk })} />
            <Pick on={!!s.glow} t="הילה סביב הפסוק" d="אור רך על מה שלומדים." go={() => set({ glow: !s.glow })} />
            <Pick on={!!s.rowTint} t="צבע לכל פסוק" d="ארבעה גוונים, לשמירה על השורה." go={() => set({ rowTint: !s.rowTint })} />
            <Pick on={!!s.marginNums} t="מספרים בשוליים" d="קטנים ושקטים, מחוץ לטקסט." go={() => set({ marginNums: !s.marginNums })} />
            <Pick on={!!s.minimap} t="מפת הפרק" d="פס דק בצד, לחיצה קופצת." go={() => set({ minimap: !s.minimap })} />
            <Pick on={!!s.sun} t="קריאה בשמש" d="שחור על לבן, אות עבה." go={() => set({ sun: !s.sun })} />
            <Pick on={!!s.autoHide} t="הסתרת כפתורים" d="נעלמים אחרי שלוש שניות." go={() => set({ autoHide: !s.autoHide })} />
          </div>
          <h3 className="mb-2 mt-6 font-semibold">איפה לומדים</h3>
          <div className="rm-pick"><Pick on={!s.place} t="רקע נקי" d="בלי ציור." go={() => set({ place: undefined })} />{Object.entries(PLACES).map(([k, [t]]) => <Pick key={k} on={s.place === k} t={t} d="ציור עדין מאחורי הטקסט." go={() => set({ place: k as ReaderSettings["place"] })} />)}</div>
          <h3 className="mb-2 mt-6 font-semibold">גלילה בלי ידיים</h3>
          <div className="rm-pick">{([["איטית", 14], ["רגילה", 26], ["מהירה", 44]] as const).map(([t, v]) => <Pick key={t} on={roll === v} t={t} d="נגיעה במסך עוצרת." go={() => { setOpen(false); setRoll(v); }} />)}</div>
        </InfoDialog>
      )}
    </>
  );
}

function Solo({ segments, start, heRef, onClose }: { segments: Seg[]; start: number; heRef: string; onClose: (n: number) => void }) {
  const ref = useRef<HTMLDivElement>(null), [at, setAt] = useState(start);
  useEffect(() => {
    const el = ref.current!; const old = document.body.style.overflow; document.body.style.overflow = "hidden";
    el.children[start - 1]?.scrollIntoView(); el.focus();
    const io = new IntersectionObserver((l) => l.forEach((e) => e.isIntersecting && setAt(Number((e.target as HTMLElement).dataset.n))), { root: el, threshold: 0.6 });
    [...el.children].forEach((c) => io.observe(c));
    return () => { io.disconnect(); document.body.style.overflow = old; };
  }, [start]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopImmediatePropagation(); onClose(at); }
      const d = ["ArrowDown", "PageDown", " ", "ArrowLeft"].includes(e.key) ? 1 : ["ArrowUp", "PageUp", "ArrowRight"].includes(e.key) ? -1 : 0;
      if (d) { e.preventDefault(); e.stopImmediatePropagation(); ref.current?.children[Math.min(segments.length, Math.max(1, at + d)) - 1]?.scrollIntoView({ behavior: "smooth" }); }
    };
    addEventListener("keydown", on, true); return () => removeEventListener("keydown", on, true);
  }, [at, onClose, segments.length]);
  return (
    <div role="dialog" aria-modal="true" aria-label="רק אני והפסוק" data-solo={at}>
      <div className="solo" ref={ref} tabIndex={-1}>{segments.map((x) => <section key={x.n} data-n={x.n}><p className="sefaria-html" dangerouslySetInnerHTML={{ __html: x.html }} /><p>{heRef}, {x.label}</p></section>)}</div>
      <div className="solo-bar"><span className="text-muted">{at} מתוך {segments.length}</span><button type="button" onClick={() => onClose(at)} className="press min-h-11 rounded-lg border border-line bg-surface px-5">חזרה ללימוד</button></div>
    </div>
  );
}
