"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "@/components/ui/Icon";
import { sifreiPrefs } from "@/lib/sifrei-prefs";
import { toast } from "@/lib/toast";

const words = (s: string) => s.replace(/[\u0591-\u05c7]/g, "").split(/[^א-ת]+/).filter((w) => w.length > 3).map((w) => w.replace(/^[ובלכמשה]/, ""));
const paras = (a: HTMLElement) => [...a.querySelectorAll<HTMLElement>(".sifrei-prose > p[data-b]")];
/** המשפט שקרוב ביותר לכותרת ולמסר של המאמר. נבחר מתוך הטקסט, בלי לנסח מחדש */
function keySentence(p: HTMLElement, goal: Set<string>): string | null {
  const t = (p.textContent ?? "").match(/[^.!?]+[.!?]+/g)?.map((x) => x.trim()).filter((x) => x.length > 30 && x.length < 220) ?? [];
  if (t.length < 2) return null;
  const s = t.map((x, i) => [x, words(x).filter((w) => goal.has(w)).length + (i === t.length - 1 ? 0.5 : 0)] as const).sort((a, b) => b[1] - a[1]);
  return s[0][1] > 0 ? s[0][0] : t[t.length - 1];
}
/** טווח של משפט בתוך פסקה, גם כשהוא חוצה כמה צמתים */
function rangeOf(p: HTMLElement, text: string): Range | null {
  const full = p.textContent ?? "", at = full.indexOf(text); if (at < 0) return null;
  const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), r = document.createRange(); let n = 0, a = false;
  for (let x = w.nextNode(); x; x = w.nextNode()) { const l = (x.textContent ?? "").length; if (!a && at < n + l) { r.setStart(x, at - n); a = true; } if (a && at + text.length <= n + l) { r.setEnd(x, at + text.length - n); return r; } n += l; }
  return null;
}
type HL = { set: (k: string, v: unknown) => void; delete: (k: string) => void };
const hl = () => (typeof CSS !== "undefined" && "highlights" in CSS ? (CSS as unknown as { highlights: HL }).highlights : null);
const mkHl = (r: Range[]) => new (window as unknown as { Highlight: new (...r: Range[]) => unknown }).Highlight(...r);

interface Verse { at: HTMLElement; href: string; he: string; html: { n: number; label: string; html: string }[]; focus: number }

/** מה שמתווסף לקריאת מאמר: משפט מפתח, קריאה מודרכת, מהלך, מקורות בשוליים, פסוק שנפתח במקומו, צביטה, תמונה מציטוט והיחידה הבאה */
export default function ArticleFx({ art, next, code }: { art: React.RefObject<HTMLDivElement | null>; next?: { id: string; title: string }; code: string }) {
  const p = sifreiPrefs.use(), router = useRouter();
  const [verse, setVerse] = useState<Verse | null>(null), [sent, setSent] = useState(-1), [pick, setPick] = useState<{ x: number; y: number; t: string } | null>(null);
  const [more, setMore] = useState<"" | "load" | "done">(""), end = useRef<HTMLDivElement>(null), nextBox = useRef<HTMLDivElement>(null);

  const sentences = useMemo(() => {
    if (!p.guide || !art.current) return [];
    return paras(art.current).flatMap((el) => ((el.textContent ?? "").match(/[^.!?]+[.!?]+["״»]?\s*/g) ?? [el.textContent ?? ""]).map((t) => ({ el, t })).filter((x) => x.t.trim().length > 3));
  }, [p.guide, art]);

  // משפט המפתח בכל פסקה
  useEffect(() => {
    const a = art.current, H = hl(); if (!a || !H) return;
    if (!p.key) { H.delete("art-key"); return; }
    const goal = new Set([...a.querySelectorAll(".sifrei-essay, .sifrei-msg")].flatMap((x) => words(x.textContent ?? "")));
    H.set("art-key", mkHl(paras(a).map((el) => { const k = keySentence(el, goal); return k ? rangeOf(el, k) : null; }).filter((x): x is Range => !!x)));
    return () => H.delete("art-key");
  }, [p.key, art]);

  // קריאה מודרכת: משפט אחד מואר
  useEffect(() => {
    const H = hl(); if (!p.guide || !sentences.length) { H?.delete("art-now"); art.current?.removeAttribute("data-guide"); return; }
    art.current?.setAttribute("data-guide", "");
    const i = sent < 0 ? Math.max(0, sentences.findIndex((s) => s.el.getBoundingClientRect().bottom > 160)) : sent;
    if (sent < 0) { setSent(i); return; }
    const s = sentences[i], r = s && rangeOf(s.el, s.t.trim());
    if (r) { H?.set("art-now", mkHl([r])); const b = r.getBoundingClientRect(); if (b.top < 130 || b.bottom > innerHeight - 150) scrollTo({ top: scrollY + b.top - innerHeight * 0.4, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
    const key = (e: KeyboardEvent) => { if ((e.target as HTMLElement).closest("input, textarea, select")) return; if (e.key === "ArrowLeft" || e.key === " ") { e.preventDefault(); setSent((n) => Math.min(sentences.length - 1, n + 1)); } if (e.key === "ArrowRight") setSent((n) => Math.max(0, n - 1)); if (e.key === "Escape") sifreiPrefs.set((x) => ({ ...x, guide: false })); };
    addEventListener("keydown", key); return () => { removeEventListener("keydown", key); H?.delete("art-now"); };
  }, [p.guide, sent, sentences, art]);
  useEffect(() => { if (!p.guide) setSent(-1); }, [p.guide]);

  // מהלך הטיעון, ומקורות בשוליים הרחבים
  useEffect(() => {
    const a = art.current; if (!a) return;
    a.querySelectorAll<HTMLElement>(".sifrei-prose > [data-b]").forEach((el) => {
      const t = el.textContent ?? "", k = el.classList.contains("sifrei-msg") ? "מסר" : el.tagName !== "P" ? "" : /\?/.test(t) ? "שאלה" : el.querySelector(".sifrei-v, .sifrei-ref") ? "מקור" : "הסבר";
      if (p.flow && k) el.dataset.step = k; else delete el.dataset.step;
    });
    const col = document.createElement("aside"); col.className = "art-side sifrei-noprint"; col.setAttribute("aria-label", "המקורות מול הטקסט");
    if (p.side) {
      let low = 0; const top = a.getBoundingClientRect().top;
      for (const el of paras(a)) {
        const refs = [...new Map([...el.querySelectorAll<HTMLAnchorElement>(".sifrei-v, .sifrei-ref")].map((x) => [x.href, x.textContent ?? ""])).entries()], note = el.dataset.note; if (!refs.length && !note) continue;
        const d = document.createElement("div"), y = Math.max(low, el.getBoundingClientRect().top - top); d.style.top = `${y}px`;
        for (const [h, t] of refs.slice(0, 6)) { const l = document.createElement("a"); l.href = h; l.textContent = t; d.append(l); }
        if (note) { const n = document.createElement("p"); n.textContent = note; d.append(n); }
        col.append(d); low = y + refs.slice(0, 6).length * 28 + (note ? 60 : 0) + 12;
      }
      a.append(col);
    }
    return () => col.remove();
  }, [p.flow, p.side, p.scale, p.leading, p.font, art]);

  // רקע שמשתנה בעדינות בין המאמרים
  useEffect(() => {
    const a = art.current; if (!a) return; const heads = [...a.querySelectorAll<HTMLElement>("[data-essay]")];
    const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) document.documentElement.dataset.artPart = String(heads.indexOf(e.target as HTMLElement) % 3); }, { rootMargin: "-20% 0px -60% 0px" });
    heads.forEach((h) => io.observe(h)); return () => { io.disconnect(); delete document.documentElement.dataset.artPart; };
  }, [art]);
  useEffect(() => { document.documentElement.toggleAttribute("data-art-evening", !!p.evening); return () => document.documentElement.removeAttribute("data-art-evening"); }, [p.evening]);

  // פסוק שנפתח במקומו; צביטה לשינוי הגודל; בחירת טקסט
  useEffect(() => {
    const a = art.current; if (!a) return;
    const click = async (e: MouseEvent) => {
      const l = (e.target as HTMLElement).closest<HTMLAnchorElement>("a.sifrei-v"); if (!l || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      e.preventDefault(); e.stopPropagation(); a.querySelector(".art-verse")?.remove();
      const box = document.createElement("div"); box.className = "art-verse"; l.closest("[data-b]")!.after(box);
      try {
        const ref = decodeURIComponent(l.getAttribute("href")!.split("/study/")[1] ?? "").split("?")[0], r = await fetch(`/api/context?ref=${encodeURIComponent(ref)}&n=1`); if (!r.ok) throw 0;
        const j = await r.json(); setVerse({ at: box, href: l.href, he: l.textContent ?? "", html: j.segments, focus: j.focus });
      } catch { box.remove(); router.push(l.getAttribute("href")!); }
    };
    let d0 = 0, s0 = 1; const dist = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const ts = (e: TouchEvent) => { if (e.touches.length === 2) { d0 = dist(e.touches); s0 = sifreiPrefs.get().scale; } };
    const tm = (e: TouchEvent) => { if (e.touches.length !== 2 || !d0) return; e.preventDefault(); const v = Math.round(Math.max(0.8, Math.min(1.7, (s0 * dist(e.touches)) / d0)) * 10) / 10; if (v !== sifreiPrefs.get().scale) sifreiPrefs.set((x) => ({ ...x, scale: v })); };
    const te = (e: TouchEvent) => { if (e.touches.length < 2) d0 = 0; };
    const sel = () => { const s = getSelection(), t = s?.toString().trim() ?? ""; if (!s || t.length < 12 || t.length > 260 || !s.anchorNode || !a.contains(s.anchorNode)) { setPick(null); return; } const b = s.getRangeAt(0).getBoundingClientRect(); setPick({ x: b.left + b.width / 2, y: b.bottom + 12, t }); };
    a.addEventListener("click", click, true); a.addEventListener("touchstart", ts, { passive: true }); a.addEventListener("touchmove", tm, { passive: false }); a.addEventListener("touchend", te); document.addEventListener("selectionchange", sel);
    return () => { a.removeEventListener("click", click, true); a.removeEventListener("touchstart", ts); a.removeEventListener("touchmove", tm); a.removeEventListener("touchend", te); document.removeEventListener("selectionchange", sel); };
  }, [art, router]);

  // היחידה הבאה נטענת בהמשך הגלילה
  useEffect(() => {
    if (!next || !end.current || more) return;
    const io = new IntersectionObserver((es) => { if (!es[0].isIntersecting || scrollY < 600) return; io.disconnect(); setMore("load");
      fetch(`/sifrei/${code}/${next.id}`).then((r) => (r.ok ? r.text() : Promise.reject())).then((h) => { const n = new DOMParser().parseFromString(h, "text/html").querySelector("[data-unit-article] article"); if (!n || !nextBox.current) throw 0; n.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id")); n.querySelectorAll("[data-b]").forEach((x) => x.removeAttribute("data-b")); n.querySelectorAll("script, style").forEach((x) => x.remove()); nextBox.current.replaceChildren(document.importNode(n, true)); setMore("done"); }).catch(() => setMore("done"));
    }, { rootMargin: "300px" });
    io.observe(end.current); return () => io.disconnect();
  }, [next, code, more]);

  async function image(t: string) {
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1080; const g = c.getContext("2d")!, im = new Image(); im.src = "/scenes/klaf.webp"; await im.decode().catch(() => undefined);
    g.fillStyle = "#efe3c8"; g.fillRect(0, 0, 1080, 1080); if (im.width) g.drawImage(im, 0, 0, 1080, 1080);
    g.fillStyle = "#2b2013"; g.textAlign = "center"; g.direction = "rtl"; let size = 64, lines: string[] = [];
    for (; size > 30; size -= 4) { g.font = `700 ${size}px "Frank Ruhl Libre", serif`; lines = []; let l = ""; for (const w of t.split(/\s+/)) { if (g.measureText(`${l} ${w}`).width > 820) { lines.push(l); l = w; } else l = `${l} ${w}`.trim(); } lines.push(l); if (lines.length * size * 1.45 < 700) break; }
    lines.forEach((l, i) => g.fillText(l, 540, 520 - ((lines.length - 1) * size * 1.45) / 2 + i * size * 1.45)); g.font = '400 30px "Frank Ruhl Libre", serif'; g.fillText(`${document.querySelector(".ur-head h1")?.textContent ?? ""} · ספר הקודש`, 540, 980);
    c.toBlob((b) => { if (!b) return; const f = new File([b], "quote.png", { type: "image/png" }); if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [f] })) { navigator.share({ files: [f] }).catch(() => undefined); return; } const u = URL.createObjectURL(b), l = document.createElement("a"); l.href = u; l.download = "quote.png"; l.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast("התמונה ירדה"); });
  }

  return (
    <>
      {verse && createPortal(<div role="group" aria-label={`${verse.he}, עם ההקשר`} className="art-verse-in">
        {verse.html.map((v) => <p key={v.n} data-focus={v.n === verse.focus || undefined}><b>{v.label}</b> <span dangerouslySetInnerHTML={{ __html: v.html }} /></p>)}
        <p className="art-verse-b"><a href={verse.href}>לפרק עם המפרשים</a><button type="button" onClick={() => { verse.at.remove(); setVerse(null); }}>סגירה</button></p>
      </div>, verse.at)}
      {p.guide && sentences.length > 0 && <div className="art-guide sifrei-noprint" role="group" aria-label="קריאה מודרכת"><button type="button" onClick={() => setSent((n) => Math.max(0, n - 1))}>המשפט הקודם</button><span>{sent + 1} מתוך {sentences.length}</span><button type="button" onClick={() => setSent((n) => Math.min(sentences.length - 1, n + 1))}>המשפט הבא</button><button type="button" aria-label="סיום הקריאה המודרכת" onClick={() => sifreiPrefs.set((x) => ({ ...x, guide: false }))}><Icon name="close" /></button></div>}
      {pick && <button type="button" className="art-pick sifrei-noprint" style={{ left: Math.max(90, Math.min(innerWidth - 90, pick.x)), top: Math.min(innerHeight - 70, pick.y) }} onMouseDown={(e) => e.preventDefault()} onClick={() => void image(pick.t)}>תמונה מהציטוט</button>}
      <div ref={end} aria-hidden />
      {next && <section className="art-next sifrei-noprint" aria-label={`היחידה הבאה: ${next.title}`} hidden={!more}><p>ממשיכים לקרוא</p><h2><a href={`/sifrei/${code}/${next.id}`}>{next.title}</a></h2>{more === "load" && <p role="status">טוען…</p>}<div ref={nextBox} /></section>}
    </>
  );
}
