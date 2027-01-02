"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { pause, play, queueStore, useNow } from "@/lib/listen";
import dynamic from "next/dynamic";
import ArticleFx from "./ArticleFx";
import QuietReading from "./QuietReading";
import Icon from "@/components/ui/Icon";
import PdfPrint from "@/components/ui/PdfPrint";
import { toast } from "@/lib/toast";
import { addToSheet } from "@/lib/reader";
import { entryKey, saveLast, savePos, sifreiReadStore, toggleMark } from "@/lib/sifrei-reading";
import { MARK_COLORS, setMark, sifreiMarks, sifreiPrefs, SIFREI_FONTS } from "@/lib/sifrei-prefs";

const BookMode = dynamic(() => import("./BookMode"), { ssr: false });

export interface TocItem { i: number; t: string; w: number; ch?: string }

const plain = (el: HTMLElement) => {
  const c = el.cloneNode(true) as HTMLElement;
  c.querySelectorAll(".sifrei-v").forEach((x) => x.remove());
  return (c.textContent ?? "").trim();
};

/** סביבת הקריאה של יחידה בספרי הקודש: תוכן עניינים חי, מצב ספר, הקראה, סימונים והערות, הגדרות טקסט */
export default function UnitReader({ code, unit, title, bookHe, cover, toc, next, pdf, msgs = {}, children }: { pdf?: string; next?: { id: string; title: string }; msgs?: Record<number, string>; code: string; unit: string; title: string; bookHe: string; cover: string | null; toc: TocItem[]; children: React.ReactNode }) {
  const key = entryKey({ code, unit });
  const st = sifreiReadStore.use();
  const prefs = sifreiPrefs.use();
  const marks = sifreiMarks.use();
  const art = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState<number>(-1);
  const [pct, setPct] = useState(0);
  const [resume, setResume] = useState<number | null>(null);
  const [book, setBook] = useState(false);
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare("share" in navigator), []);
  const [panel, setPanel] = useState(false);
  const [sel, setSel] = useState<{ b: number; top: number; note: boolean } | null>(null);
  const marked = st.marks.some((m) => entryKey(m) === key);
  const curRef = useRef(-1);
  const [one, setOne] = useState(0), dlg = useRef<HTMLDialogElement>(null);
  const wordsAll = toc.reduce((a, t) => a + t.w, 0);
  // קצב הקריאה נלמד מהגלילה, במכשיר בלבד
  useEffect(() => {
    let last = Date.now(), y = scrollY, sec = 0, w = 0;
    const t = setInterval(() => { const d = (Date.now() - last) / 1000, h = art.current?.offsetHeight ?? 0, dy = scrollY - y; last = Date.now(); y = scrollY; if (document.hidden || !h || dy <= 0 || dy > innerHeight * 1.2) return; sec += d; w += (dy / h) * wordsAll; if (w > 400 && sec > 60) { const v = Math.max(80, Math.min(450, (w / sec) * 60)); sifreiPrefs.set((s) => ({ ...s, wpm: Math.round(s.wpm ? s.wpm * 0.7 + v * 0.3 : v) })); sec = 0; w = 0; } }, 15000);
    return () => clearInterval(t);
  }, [wordsAll]);

  // מקום קריאה, אחוז ומאמר נוכחי
  useEffect(() => {
    saveLast({ code, unit, title, bookHe });
    const saved = sifreiReadStore.get().pos[key];
    if (saved && saved >= 4 && saved < 97 && !location.hash) setResume(saved);
    let raf = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const heads = () => [...(art.current?.querySelectorAll<HTMLElement>("[data-essay]") ?? [])];
    const upd = () => {
      raf = 0;
      const a = art.current;
      if (!a) return;
      const r = a.getBoundingClientRect();
      const p = Math.max(0, Math.min(100, ((innerHeight * 0.6 - r.top) / r.height) * 100));
      setPct(p);
      let c = -1;
      for (const h of heads()) { if (h.getBoundingClientRect().top < 140) c = Number(h.dataset.b); else break; }
      if (c !== curRef.current) { curRef.current = c; setCur(c); }
      if (!timer) timer = setTimeout(() => { timer = null; if (scrollY > 200) savePos({ code, unit }, p); }, 500);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
    upd();
    addEventListener("scroll", on, { passive: true });
    if (new URLSearchParams(location.search).get("view") === "book") setBook(true);
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); if (timer) clearTimeout(timer); };
  }, [code, unit, title, bookHe, key]);

  // תתי-פרקים מתקפלים: לחיצה על כותרת משנה מסתירה את מה שתחתיה עד הכותרת הבאה
  useEffect(() => {
    const heads = [...(art.current?.querySelectorAll<HTMLElement>("h4.sifrei-h3") ?? [])];
    const under = (h: Element) => {
      const out: HTMLElement[] = [];
      for (let n = h.nextElementSibling as HTMLElement | null; n && !/^H[234]$/.test(n.tagName); n = n.nextElementSibling as HTMLElement | null) out.push(n);
      return out;
    };
    const set = (h: HTMLElement, open: boolean) => {
      h.querySelector("button")?.setAttribute("aria-expanded", String(open));
      under(h).forEach((el) => (el.hidden = !open));
    };
    const undo = heads.map((h) => {
      if (!under(h).length) return () => {};
      const text = h.textContent ?? "", b = document.createElement("button");
      b.type = "button";
      b.className = "ur-fold";
      b.textContent = text;
      b.setAttribute("aria-expanded", "true");
      b.onclick = () => set(h, b.getAttribute("aria-expanded") !== "true");
      h.replaceChildren(b);
      return () => { set(h, true); h.textContent = text; };
    });
    // קישור אל פסקה מקופלת פותח אותה
    const reveal = () => {
      const t = location.hash && art.current?.querySelector<HTMLElement>(`[id="${CSS.escape(location.hash.slice(1))}"]`);
      if (!t || !t.hidden) return;
      const h = heads.find((x) => under(x).includes(t));
      if (h) { set(h, true); t.scrollIntoView(); }
    };
    addEventListener("hashchange", reveal);
    return () => { removeEventListener("hashchange", reveal); undo.forEach((f) => f()); };
  }, [code, unit]);

  // סימונים שמורים על הפסקאות
  useEffect(() => {
    art.current?.querySelectorAll<HTMLElement>("[data-b]").forEach((el) => {
      const m = marks[`${key}/b${el.dataset.b}`];
      if (m?.c) el.dataset.hl = m.c; else delete el.dataset.hl;
      if (m?.note) el.dataset.note = m.note; else delete el.dataset.note;
    });
  }, [marks, key]);

  // הקראה דרך הנגן של האתר, פסקה אחר פסקה
  const path = usePathname(), heard = useNow(), queue = queueStore.use();
  const speaking = heard.on && queue[heard.i]?.h === path ? Number([...(art.current?.querySelectorAll<HTMLElement>("[data-b]") ?? [])][heard.p]?.dataset.b ?? -1) : null;
  const speak = (from: number) => {
    const els = [...(art.current?.querySelectorAll<HTMLElement>("[data-b]") ?? [])], k = els.findIndex((e) => Number(e.dataset.b) >= from);
    play({ t: title, h: path, parts: els.map((e) => plain(e).replace(/\s+/g, " ").trim() || "…") }, Math.max(0, k));
  };
  const stop = pause;
  useEffect(() => {
    const r = speaking === null ? null : art.current?.querySelector(`[data-b="${speaking}"]`);
    const q = r?.getBoundingClientRect(); if (r && q && (q.top < 90 || q.bottom > innerHeight - 110)) r.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [speaking]);
  useEffect(() => {
    art.current?.querySelectorAll("[data-speaking]").forEach((e) => e.removeAttribute("data-speaking"));
    if (speaking !== null) art.current?.querySelector(`[data-b="${speaking}"]`)?.setAttribute("data-speaking", "");
  }, [speaking]);

  const openMenu = (el: HTMLElement) => {
    const a = art.current!.getBoundingClientRect();
    setSel({ b: Number(el.dataset.b), top: el.getBoundingClientRect().bottom - a.top + 6, note: false });
  };
  const onClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("a, button, textarea, [data-para-menu]") || getSelection()?.toString()) return;
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-b]");
    if (!el || sel?.b === Number(el.dataset.b)) setSel(null);
    else openMenu(el);
  };
  // מקלדת: Alt+M פותח את התפריט של הפסקה שבמרכז המסך, Escape סוגר
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSel(null);
      if (!e.altKey || e.code !== "KeyM") return;
      e.preventDefault();
      const list = [...(art.current?.querySelectorAll<HTMLElement>("[data-b]") ?? [])];
      const el = list.find((x) => x.getBoundingClientRect().bottom > innerHeight * 0.4);
      if (!el) return;
      openMenu(el);
      setTimeout(() => art.current?.querySelector<HTMLElement>("[data-para-menu] button")?.focus(), 50);
    };
    addEventListener("keydown", on);
    return () => removeEventListener("keydown", on);
  }, []);
  const el = sel ? art.current?.querySelector<HTMLElement>(`[data-b="${sel.b}"]`) : null;
  const mk = sel ? `${key}/b${sel.b}` : "";
  const cite = (t: string) => `${t}\n(${bookHe}, ${title}. ספרי הקודש) ${location.origin}/sifrei/${key}#b${sel?.b}`;
  const text = el ? plain(el) : "";
  const set = (patch: Parameters<typeof setMark>[1] extends infer P ? Partial<P> : never) => setMark(mk, { ...patch, text: text.slice(0, 400), title: `${bookHe}, ${title}` });
  const copy = async (t: string, ok: string) => { try { await navigator.clipboard.writeText(t); toast(ok); } catch { toast("ההעתקה נחסמה בדפדפן"); } };

  const font = SIFREI_FONTS.find((f) => f[0] === prefs.font)?.[2];
  const vars = { "--read-scale": prefs.scale, "--read-leading": prefs.leading, "--read-font": font, "--read-align": prefs.justify ? "justify" : "start" } as React.CSSProperties;
  const Toc = (
    <ol className="ur-toc">
      {toc.map((t) => (
        <li key={t.i}>
          {t.ch && <p>{t.ch}</p>}
          <a href={`#b${t.i}`} aria-current={cur === t.i ? "true" : undefined}><span>{t.t}</span><small>{Math.max(1, Math.round(t.w / (prefs.wpm ?? 200)))} דק׳</small></a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="ur" style={vars} data-unit-reader data-refs={prefs.refs ? "on" : "off"}>
      <div className="fixed inset-x-0 top-0 z-50 h-[3px] print:hidden" aria-hidden><div className="h-full bg-gold" style={{ width: `${pct}%` }} /></div>
      <div className="ur-tools sifrei-noprint" data-reader-tools>
        <button type="button" onClick={() => setBook(true)} className="press ur-main" data-open-book><Icon name="book" /> קריאה בספר</button>
        <button type="button" onClick={() => (speaking === null ? speak(cur >= 0 ? cur : 0) : stop())} aria-pressed={speaking !== null} className="press ur-btn"><Icon name={speaking === null ? "sound" : "close"} /> {speaking === null ? "הקראה" : "עצירת ההקראה"}</button>
        <button type="button" onClick={() => toggleMark({ code, unit, title, bookHe })} aria-pressed={marked} className="press ur-btn"><Icon name="bookmark" filled={marked} /> {marked ? "שמור בסימניות" : "סימנייה"}</button>
        <button type="button" onClick={() => setPanel((p) => !p)} aria-expanded={panel} className="press ur-btn"><span aria-hidden className="font-serif font-bold">אא</span> תצוגת הטקסט</button>
        <button type="button" onClick={() => sifreiPrefs.set((s) => ({ ...s, guide: !s.guide }))} aria-pressed={!!prefs.guide} className="press ur-btn" data-guide-btn><Icon name="eye" /> משפט אחר משפט</button>
        <button type="button" onClick={() => { setOne(Math.max(0, toc.findIndex((t) => t.i === cur))); dlg.current?.showModal(); }} className="press ur-btn" data-one-btn><Icon name="cards" /> בקצרה</button>
        <QuietReading />
        {pdf ? <PdfPrint file={pdf} he={title} label="הדפסה (קובץ PDF)" className="press ur-btn" /> : <button type="button" onClick={() => window.print()} className="press ur-btn"><Icon name="print" /> הדפסה</button>}
        {resume !== null && (
          <button type="button" data-resume className="press ur-btn ur-resume" onClick={() => { const r = art.current!.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height * resume) / 100 - innerHeight * 0.6 }); setResume(null); }}>
            המשך מהמקום שעצרת ({resume}%)
          </button>
        )}
      </div>
      {panel && (
        <div className="ur-panel sifrei-noprint" role="group" aria-label="תצוגת הטקסט">
          <label>גודל <input type="range" min={0.8} max={1.7} step={0.1} value={prefs.scale} onChange={(e) => sifreiPrefs.set((s) => ({ ...s, scale: Number(e.target.value) }))} aria-valuetext={`${Math.round(prefs.scale * 100)}%`} /></label>
          <label>מרווח שורות <input type="range" min={1.6} max={2.6} step={0.1} value={prefs.leading} onChange={(e) => sifreiPrefs.set((s) => ({ ...s, leading: Number(e.target.value) }))} /></label>
          <label>גופן <select value={prefs.font} onChange={(e) => sifreiPrefs.set((s) => ({ ...s, font: e.target.value as typeof s.font }))}>{SIFREI_FONTS.map(([id, he]) => <option key={id} value={id}>{he}</option>)}</select></label>
          <label><input type="checkbox" checked={prefs.justify} onChange={(e) => sifreiPrefs.set((s) => ({ ...s, justify: e.target.checked }))} /> יישור לשני הצדדים</label>
          <label><input type="checkbox" checked={prefs.refs} onChange={(e) => sifreiPrefs.set((s) => ({ ...s, refs: e.target.checked }))} /> מראי מקום ליד פסוקים</label>
          {([["key", "משפט מפתח בכל פסקה"], ["flow", "מהלך הטיעון"], ["side", "מקורות בשוליים, במסך רחב"], ["evening", "מצב ערב"]] as const).map(([k, he]) => <label key={k}><input type="checkbox" checked={!!prefs[k]} onChange={(e) => sifreiPrefs.set((s) => ({ ...s, [k]: e.target.checked }))} /> {he}</label>)}
          <p className="basis-full text-center text-muted">לחיצה על פסקה (או Alt+M) פותחת סימון בצבע, הערה, העתקה עם המקור והקראה.</p>
        </div>
      )}
      <div className="ur-grid">
        <aside className="ur-side sifrei-noprint"><nav aria-label="המאמרים ביחידה"><h2>המאמרים</h2>{Toc}</nav></aside>
        <div className="min-w-0">
          <details className="ur-toc-m sifrei-noprint"><summary>{toc.length === 1 ? "מאמר אחד" : `${toc.length} מאמרים`} ביחידה הזו</summary>{Toc}</details>
          <div ref={art} className="relative" onClick={onClick} data-unit-article>
            {children}
            {sel && el && (
              <div data-para-menu role="group" aria-label="פעולות על הפסקה" className="ur-menu sifrei-noprint" style={{ top: sel.top }}>
                {MARK_COLORS.map(([c, he]) => (
                  <button key={c} type="button" aria-label={`סימון ב${he}`} aria-pressed={marks[mk]?.c === c} onClick={() => set({ c: marks[mk]?.c === c ? undefined : c })} className="ur-dot" style={{ background: `var(--hl-${c})` }} />
                ))}
                <button type="button" onClick={() => setSel({ ...sel, note: !sel.note })} aria-expanded={sel.note}>הערה</button>
                <button type="button" onClick={() => void copy(cite(text), "הועתק עם המקור")}>העתקה</button>
                <button type="button" onClick={() => void copy(`${location.origin}/sifrei/${key}#b${sel.b}`, "הקישור לפסקה הועתק")}>קישור</button>
                {canShare && <button type="button" onClick={() => { navigator.share({ text: cite(text) }).catch(() => undefined); }}>שיתוף</button>}
                <button type="button" onClick={() => { addToSheet({ kind: "text", title: `ספרי הקודש, ${bookHe}, ${title}`, html: text.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`) }); toast("נוסף לדף המקורות"); }}>לדף מקורות</button>
                <button type="button" onClick={() => { speak(sel.b); setSel(null); }}>הקראה מכאן</button>
                <button type="button" onClick={() => setSel(null)} aria-label="סגירה"><Icon name="close" /></button>
                {sel.note && <textarea className="hand" autoFocus rows={3} defaultValue={marks[mk]?.note ?? ""} onChange={(e) => set({ note: e.target.value.trim() ? e.target.value : undefined })} aria-label="הערה אישית על הפסקה" placeholder="הערה אישית. נשמרת בדפדפן הזה בלבד." />}
              </div>
            )}
          </div>
        </div>
      </div>
      <ArticleFx art={art} next={next} code={code} />
      <dialog ref={dlg} className="art-one sifrei-noprint" aria-label="המאמר בקצרה" onClick={(e) => { if (e.target === e.currentTarget) dlg.current?.close(); }}>
        {toc[one] && <><h3>{toc[one].t}</h3>{msgs[toc[one].i] && <p>{msgs[toc[one].i]}</p>}<p className="text-base!">{one + 1} מתוך {toc.length} מאמרים. {Math.max(1, Math.round(toc[one].w / (prefs.wpm ?? 200)))} דק׳ לקריאה מלאה.</p>
          <footer><button type="button" disabled={!one} onClick={() => setOne((n) => n - 1)}>הקודם</button><button type="button" disabled={one >= toc.length - 1} onClick={() => setOne((n) => n + 1)}>הבא</button><a href={`#b${toc[one].i}`} onClick={() => dlg.current?.close()}>למאמר המלא</a><button type="button" onClick={() => dlg.current?.close()}>סגירה</button></footer></>}
      </dialog>
      {book && <BookMode code={code} unit={unit} title={title} bookHe={bookHe} cover={cover} toc={toc} startAt={cur < 0 ? 0 : cur} onClose={() => setBook(false)} />}
    </div>
  );
}
