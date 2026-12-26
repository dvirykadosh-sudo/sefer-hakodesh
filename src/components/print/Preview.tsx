"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";

/** כללי העיצוב של ההדפסה, כשהם חלים על המסך */
function printCss(): string {
  const walk = (rules: CSSRuleList): string => [...rules].map((r) => {
    if (r instanceof CSSMediaRule) { const c = r.conditionText; return /print/.test(c) ? walk(r.cssRules) : /screen/.test(c) || /max-width/.test(c) ? "" : `@media ${c}{${walk(r.cssRules)}}`; }
    if (r instanceof CSSPageRule) return "";
    return r.cssText;
  }).join("\n");
  return [...document.styleSheets].map((s) => { try { return walk(s.cssRules); } catch { return ""; } }).join("\n");
}
const W = 794, H = 1123;

/** תצוגה לפני הדפסה: הדף כפי שייצא, עמוד אחרי עמוד. מספר העמודים משוער */
export default function Preview({ onClose }: { onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null), frame = useRef<HTMLIFrameElement>(null), [pages, setPages] = useState(0), [high, setHigh] = useState(H), [k, setK] = useState(1);
  useEffect(() => {
    const d = box.current?.parentElement as HTMLDialogElement, back = document.activeElement as HTMLElement | null;
    d.showModal();
    const f = frame.current!, doc = f.contentDocument!, main = document.querySelector("main")!, full = !!main.querySelector(".tp, .al-page"), pad = full ? 0 : 53;
    doc.documentElement.lang = "he"; doc.documentElement.dir = "rtl"; doc.documentElement.className = document.documentElement.className; doc.documentElement.dataset.theme = "day";
    const st = doc.createElement("style"); st.textContent = `${printCss()}\nhtml,body{background:#fff!important;margin:0!important;overflow:hidden!important}body{padding:${pad}px!important;box-sizing:border-box;width:${W}px;min-height:0!important}`;
    doc.head.replaceChildren(st);
    const copy = main.cloneNode(true) as HTMLElement;
    copy.querySelectorAll("script").forEach((s) => s.remove());
    // ציור על קנבס אינו מועתק עם האלמנט
    const from = main.querySelectorAll("canvas"); copy.querySelectorAll("canvas").forEach((c, i) => { const im = doc.createElement("img"); try { im.src = from[i].toDataURL(); } catch { return; } im.style.maxWidth = "100%"; c.replaceWith(im); });
    doc.body.className = document.body.className; doc.body.replaceChildren(copy);
    const lay = () => {
      const page = H - 2 * pad, top = () => doc.body.getBoundingClientRect().top + pad;
      doc.querySelectorAll("[data-gap]").forEach((x) => x.remove());
      if (!full) for (const e of [...copy.querySelectorAll<HTMLElement>("*")]) {
        const cs = f.contentWindow!.getComputedStyle(e); if (cs.display === "none") continue;
        const r = e.getBoundingClientRect(), y = r.top - top(), left = page - (y % page), force = cs.breakBefore === "page", keep = cs.breakInside === "avoid" && r.height < page && r.height > left;
        if (y > 1 && ((force && left < page - 1) || keep)) { const g = doc.createElement("div"); g.dataset.gap = ""; g.style.cssText = `display:block;height:${left}px`; e.before(g); }
      }
      const h = copy.getBoundingClientRect().height, n = Math.max(1, Math.ceil((h - 8) / page));
      setPages(n); setHigh(full ? h : n * page + 2 * pad); setK(Math.min(1, (box.current!.clientWidth - 40) / W));
    };
    const t = [setTimeout(lay, 150), setTimeout(lay, 900)];
    return () => { t.forEach(clearTimeout); back?.focus(); };
  }, []);
  return (
    <dialog className="pvw no-print" aria-label="תצוגה לפני הדפסה" onClose={onClose} onCancel={onClose} data-print-preview>
      <div className="pvw-b"><p><b>כך זה ייראה על הנייר</b><span role="status">{pages ? (pages === 1 ? "עמוד אחד" : `בערך ${pages} עמודים`) : "מכין…"}</span></p>
        <div><button type="button" className="btn btn-1" onClick={() => { onClose(); setTimeout(() => window.print(), 80); }}><Icon name="print" /> להדפסה</button><button type="button" className="btn btn-2" onClick={onClose}>חזרה</button></div></div>
      <div ref={box} className="pvw-s" tabIndex={0} role="region" aria-label="הדף המודפס"><div style={{ width: W * k, height: high * k }}><iframe ref={frame} title="הדף המודפס" tabIndex={-1} style={{ width: W, height: high, transform: `scale(${k})` }} />{Array.from({ length: Math.max(0, pages - 1) }, (_, i) => <i key={i} style={{ top: ((i + 1) * (high / pages)) * k }}>עמוד {i + 2}</i>)}</div></div>
    </dialog>
  );
}
export function PreviewButton() {
  const [on, setOn] = useState(false);
  return <><button type="button" className="btn btn-2 no-print" onClick={() => setOn(true)} data-preview-open><Icon name="eye" /> תצוגה לפני הדפסה</button>{on && <Preview onClose={() => setOn(false)} />}</>;
}
