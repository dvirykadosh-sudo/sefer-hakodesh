"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import InfoDialog from "@/components/ui/InfoDialog";
import { shareOrDownload } from "@/lib/browser-tools";
import { createLocalStore } from "@/lib/local-store";
import { heRefFromUrl, parseUrlRef, studyHref } from "@/lib/refs";
import { stripHtml } from "@/lib/text-utils";
import { toast } from "@/lib/toast";

interface Card { id: string; he: string; text: string; x: number; y: number; k: number; ref?: string; seg?: number; note?: boolean }
interface Desk { cards: Card[]; links: [string, string][] }
const EMPTY: Desk = { cards: [], links: [] };
const store = createLocalStore<Desk>("sefer:desk", EMPTY, (r) => { const d = r as Desk; return d && Array.isArray(d.cards) && Array.isArray(d.links) ? { cards: d.cards.filter((c) => c && typeof c.id === "string" && typeof c.text === "string" && Number.isFinite(c.x) && Number.isFinite(c.y)).slice(0, 60), links: d.links.filter((l) => Array.isArray(l) && l.length === 2) } : EMPTY; });
const KIND = ["#a97f34", "#2f6f8f", "#8a3b4c"], W = 320, TRY = ["בראשית א, א", "ברכות ב ע״א", "אבות א, א", "תהילים כג"];
type G = { en: string; he: string; comments: { sourceHeRef: string; bodyHtml: string; dibur?: string }[] };
/** גובה משוער של כרטיס, לחוטים ולתמונה */
const tall = (c: Card) => (c.note ? 170 : Math.min(420, 60 + Math.ceil(c.text.length / 34) * 31));

export default function SugyaDesk({ add }: { add?: string }) {
  const d = store.use(), box = useRef<HTMLDivElement>(null), [v, setV] = useState({ x: 0, y: 0, z: 1 }), view = useRef(v), [q, setQ] = useState(""), [busy, setBusy] = useState(false), [from, setFrom] = useState<string | null>(null), [pick, setPick] = useState<{ c: Card; g: G[] | null; err?: string } | null>(null), [ready, setReady] = useState(false), pts = useRef(new Map<number, { x: number; y: number }>()), drag = useRef<{ id: string; dx: number; dy: number } | null>(null), once = useRef(false);
  view.current = v;
  const zoomAt = useCallback((px: number, py: number, f: number) => setV((o) => { const z = Math.min(2.2, Math.max(0.25, o.z * f)); return { z, x: px - ((px - o.x) * z) / o.z, y: py - ((py - o.y) * z) / o.z }; }), []);
  const fit = useCallback(() => { const r = box.current!.getBoundingClientRect(), c = store.get().cards; if (!c.length) return setV({ x: r.width / 2 - W / 2, y: 90, z: 1 }); const x0 = Math.min(...c.map((k) => k.x)), y0 = Math.min(...c.map((k) => k.y)), x1 = Math.max(...c.map((k) => k.x + W)), y1 = Math.max(...c.map((k) => k.y + tall(k))), top = r.width < 700 ? 175 : 85, z = Math.min(1.15, Math.max(0.25, Math.min((r.width - 40) / (x1 - x0), (r.height - top - 25) / (y1 - y0)))); setV({ z, x: (r.width - (x1 - x0) * z) / 2 - x0 * z, y: top - y0 * z }); }, []);
  /** מקום פנוי: שמאלה מהכרטיס האחרון, ובשורה חדשה אחרי שלושה */
  const place = (near?: Card) => { const c = store.get().cards; let x = near ? near.x - 380 : c.length ? c[c.length - 1].x - 380 : 0, y = near ? near.y : c.length ? c[c.length - 1].y : 0; if (!near && c.length % 3 === 0 && c.length) { x = Math.max(...c.map((k) => k.x)); y = Math.max(...c.map((k) => k.y + tall(k))) + 50; } for (let i = 0; i < 60 && c.some((k) => Math.abs(k.x - x) < W + 20 && y < k.y + tall(k) + 20 && k.y < y + 260); i++) y += 40; return { x, y }; };
  const put = (c: Omit<Card, "id" | "x" | "y">, near?: Card) => { if (store.get().cards.length >= 60) return void toast("השולחן מלא. הסירו כרטיס כדי להוסיף", "⚠️"); const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`; store.set((s) => ({ cards: [...s.cards, { ...c, id, ...place(near) }], links: near ? [...s.links, [near.id, id]] : s.links })); requestAnimationFrame(fit); };
  const load = async (urlRef: string) => {
    const p = parseUrlRef(urlRef); if (!p?.book) throw new Error("מראה מקום לא תקין");
    const r = await fetch(`/api/page/${encodeURIComponent(p.base)}`), j = await r.json(); if (!r.ok) throw new Error(j.error ?? "הטקסט לא נטען");
    const seg = Number(p.focus ?? 0) || 0, list = j.segments as { n: number; label: string; html: string }[], one = seg && list.find((s) => s.n === seg);
    put({ he: `${heRefFromUrl(p.base)}${one ? `, ${one.label}` : ""}`, text: one ? stripHtml(one.html) : list.map((s) => `(${s.label}) ${stripHtml(s.html)}`).join(" ").slice(0, 3000), k: 0, ref: one ? `${p.base}.${seg}` : p.base, seg: seg || 1 });
  };
  const run = async (f: () => Promise<void>) => { setBusy(true); try { await f(); } catch (e) { toast(e instanceof Error && /[א-ת]/.test(e.message) ? e.message : "לא הצלחנו לטעון. נסו שוב", "⚠️"); } finally { setBusy(false); } };
  const ask = (t: string) => run(async () => { const r = await fetch(`/api/resolve?q=${encodeURIComponent(t)}`), j = await r.json(); if (!r.ok) throw new Error(j.error); await load(j.urlRef); setQ(""); });
  useEffect(() => { setReady(true); fit(); if (add && !once.current) { once.current = true; history.replaceState(null, "", "/desk"); if (!store.get().cards.some((c) => c.ref === add)) void run(() => load(add)); } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  // גלגלת: התקרבות אל הסמן. מעל טקסט ארוך היא גוללת אותו, אלא אם מחזיקים Ctrl
  useEffect(() => { const el = box.current!; const w = (e: WheelEvent) => { const t = (e.target as Element).closest<HTMLElement>(".dk-t"); if (t && !e.ctrlKey && t.scrollHeight > t.clientHeight + 2) return; e.preventDefault(); const r = el.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * 0.0018)); }; el.addEventListener("wheel", w, { passive: false }); return () => el.removeEventListener("wheel", w); }, [zoomAt]);
  const move = (id: string, x: number, y: number) => store.set((s) => ({ ...s, cards: s.cards.map((c) => (c.id === id ? { ...c, x, y } : c)) }));
  const down = (e: React.PointerEvent) => {
    const t = e.target as Element; if (t.closest("button, a, input, select, textarea, .dk-bar, .dk-empty button")) return;
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); const c = t.closest<HTMLElement>(".dk-c");
    if (c && pts.current.size === 1) { if (t.closest(".dk-t") && e.pointerType !== "mouse") { pts.current.delete(e.pointerId); return; } const k = d.cards.find((x) => x.id === c.dataset.card)!; drag.current = { id: k.id, dx: e.clientX / v.z - k.x, dy: e.clientY / v.z - k.y }; } else drag.current = null;
    try { box.current!.setPointerCapture(e.pointerId); } catch { /* אין לכידה */ }
  };
  const over = (e: React.PointerEvent) => {
    const p = pts.current.get(e.pointerId); if (!p) return; const n = { x: e.clientX, y: e.clientY };
    if (pts.current.size === 2) { const o = [...pts.current.entries()].find(([k]) => k !== e.pointerId)![1], r = box.current!.getBoundingClientRect(), a = Math.hypot(p.x - o.x, p.y - o.y), b = Math.hypot(n.x - o.x, n.y - o.y); if (a > 5) zoomAt((n.x + o.x) / 2 - r.left, (n.y + o.y) / 2 - r.top, b / a); }
    else if (drag.current) move(drag.current.id, e.clientX / v.z - drag.current.dx, e.clientY / v.z - drag.current.dy);
    else setV((o) => ({ ...o, x: o.x + n.x - p.x, y: o.y + n.y - p.y }));
    pts.current.set(e.pointerId, n);
  };
  const up = (e: React.PointerEvent) => { pts.current.delete(e.pointerId); if (!pts.current.size) drag.current = null; };
  const link = (id: string) => { if (!from) return setFrom(id); if (from !== id) store.set((s) => { const has = s.links.some(([a, b]) => (a === from && b === id) || (a === id && b === from)); return { ...s, links: has ? s.links.filter(([a, b]) => !((a === from && b === id) || (a === id && b === from))) : [...s.links, [from, id]] }; }); setFrom(null); };
  const drop = (id: string) => { const old = store.get(); store.set((s) => ({ cards: s.cards.filter((c) => c.id !== id), links: s.links.filter((l) => !l.includes(id)) })); setUndo(old); };
  const [undo, setUndo] = useState<Desk | null>(null); useEffect(() => { if (!undo) return; const t = setTimeout(() => setUndo(null), 9000); return () => clearTimeout(t); }, [undo]);
  const more = async (c: Card) => { setPick({ c, g: null }); try { const p = parseUrlRef(c.ref!)!, r = await fetch(`/api/commentary/${encodeURIComponent(p.base)}?segment=${c.seg ?? 1}`), j = await r.json(); if (!r.ok) throw new Error(j.error); setPick({ c, g: (j.groups as G[]).filter((g) => g.comments.length) }); } catch (e) { setPick({ c, g: [], err: e instanceof Error && /[א-ת]/.test(e.message) ? e.message : "המפרשים לא נטענו. נסו שוב" }); } };
  const path = (a: Card, b: Card) => { const ax = a.x + W / 2, ay = a.y + tall(a) / 2, bx = b.x + W / 2, by = b.y + tall(b) / 2, sag = Math.min(90, Math.hypot(ax - bx, ay - by) * 0.16); return `M${ax} ${ay} Q${(ax + bx) / 2} ${(ay + by) / 2 + sag} ${bx} ${by}`; };
  const save = () => run(async () => {
    await Promise.all([document.fonts.load('26px "Frank Ruhl Libre"'), document.fonts.load('700 26px "Frank Ruhl Libre"')]).catch(() => undefined);
    const S = 1.6, P = 60, cv = document.createElement("canvas"), g = cv.getContext("2d")!, font = '19px "Frank Ruhl Libre"';
    g.font = font; const lay = d.cards.map((c) => { const lines: string[] = []; let l = ""; for (const w of c.text.split(/\s+/)) { const t = l ? `${l} ${w}` : w; if (g.measureText(t).width > W - 30 && l) { lines.push(l); l = w; } else l = t; } if (l) lines.push(l); const cut = lines.length > 13 ? [...lines.slice(0, 12), `${lines[12].slice(0, -2)}…`] : lines; return { c, lines: cut, h: 62 + cut.length * 29 }; });
    const x0 = Math.min(...lay.map((k) => k.c.x)) - P, y0 = Math.min(...lay.map((k) => k.c.y)) - P, x1 = Math.max(...lay.map((k) => k.c.x + W)) + P, y1 = Math.max(...lay.map((k) => k.c.y + k.h)) + P + 40, s = Math.min(S, 7000 / Math.max(x1 - x0, y1 - y0));
    cv.width = Math.round((x1 - x0) * s); cv.height = Math.round((y1 - y0) * s); g.scale(s, s); g.fillStyle = "#3a2413"; g.fillRect(0, 0, x1 - x0, y1 - y0); g.translate(-x0, -y0);
    g.strokeStyle = "#e2b65c"; g.lineWidth = 3.5; for (const [a, b] of d.links) { const A = d.cards.find((c) => c.id === a), B = d.cards.find((c) => c.id === b); if (A && B) g.stroke(new Path2D(path(A, B))); }
    g.direction = "rtl"; g.textAlign = "right"; for (const { c, lines, h } of lay) { g.save(); g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 14; g.shadowOffsetY = 6; g.fillStyle = c.note ? "#fdeeb1" : "#fbf4e2"; g.fillRect(c.x, c.y, W, h); g.restore(); g.fillStyle = KIND[c.k] ?? KIND[0]; g.fillRect(c.x, c.y, W, 7); g.fillStyle = "#5b3413"; g.font = '700 20px "Frank Ruhl Libre"'; g.fillText(c.he, c.x + W - 14, c.y + 36, W - 28); g.fillStyle = "#241806"; g.font = font; lines.forEach((t, i) => g.fillText(t, c.x + W - 14, c.y + 66 + i * 29, W - 28)); }
    g.fillStyle = "#fbecc8"; g.font = '18px "Frank Ruhl Libre"'; g.fillText("שולחן הסוגיה, ספר הקודש", x1 - 24, y1 - 20);
    const blob = await new Promise<Blob | null>((r) => cv.toBlob(r, "image/png")); if (!blob) throw new Error("התמונה גדולה מדי. נסו לקרב את הכרטיסים"); await shareOrDownload(blob, "sugya-desk.png", "שולחן הסוגיה");
  });
  const key = (e: React.KeyboardEvent, c: Card) => { if (e.target !== e.currentTarget) return; const m = ({ ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] } as Record<string, number[]>)[e.key]; if (m) { e.preventDefault(); e.stopPropagation(); move(c.id, c.x + m[0], c.y + m[1]); } else if (e.key === "Enter") link(c.id); else if (e.key === "Delete") drop(c.id); };
  const cards = ready ? d.cards : [];
  return (
    <main ref={box} className="dk" onPointerDown={down} onPointerMove={over} onPointerUp={up} onPointerCancel={up} data-desk={cards.length} data-zoom={v.z.toFixed(2)}>
      <h1 className="sr-only">שולחן סוגיה</h1>
      {!cards.length && <div className="dk-empty"><h2>שולחן סוגיה</h2><p className="max-w-lg text-xl leading-relaxed">מניחים מקורות על השולחן, מחברים ביניהם בחוטים, ושומרים תמונה לשיעור.</p><ul>{TRY.map((t) => <li key={t}><button type="button" onClick={() => void ask(t)} disabled={busy}>{t}</button></li>)}</ul></div>}
      <div className="dk-s" style={{ transform: `translate(${v.x}px, ${v.y}px) scale(${v.z})` }}>
        <svg aria-hidden>{d.links.map(([a, b]) => { const A = cards.find((c) => c.id === a), B = cards.find((c) => c.id === b); return A && B ? <g key={a + b} fill="none"><path d={path(A, B)} stroke="#0006" strokeWidth="7" transform="translate(3 6)" /><path d={path(A, B)} stroke="#e2b65c" strokeWidth="4" strokeLinecap="round" /></g> : null; })}</svg>
        {cards.map((c) => <article key={c.id} className="dk-c" dir="rtl" tabIndex={0} aria-label={`${c.he}. חיצים מזיזים, Enter מחבר, Delete מסיר`} data-card={c.id} data-note={c.note || undefined} data-from={from === c.id || undefined} style={{ left: c.x, top: c.y, ["--k" as string]: KIND[c.k] ?? KIND[0] }} onKeyDown={(e) => key(e, c)} onClick={(e) => { if (from && from !== c.id && !(e.target as Element).closest("button, a, textarea")) link(c.id); }}>
          <header>{c.ref ? <Link href={studyHref(c.ref)}>{c.he}</Link> : <b>{c.he}</b>}<span>{c.ref && <button type="button" aria-label={`מפרשים על ${c.he}`} title="מפרשים" onClick={() => void more(c)} data-desk-more><Icon name="books" /></button>}<button type="button" aria-label={from ? `חיבור אל ${c.he}` : `חוט מ${c.he}`} title="חוט אל כרטיס אחר" aria-pressed={from === c.id} onClick={() => link(c.id)} data-desk-link><Icon name="link" /></button><button type="button" aria-label={`הסרת ${c.he}`} title="הסרה" onClick={() => drop(c.id)}><Icon name="close" /></button></span></header>
          {c.note ? <textarea aria-label="ההערה שלי" maxLength={600} value={c.text} onChange={(e) => store.set((s) => ({ ...s, cards: s.cards.map((x) => (x.id === c.id ? { ...x, text: e.target.value } : x)) }))} /> : <p className="dk-t">{c.text}</p>}
        </article>)}
      </div>
      <div className="dk-bar">
        <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) void ask(q.trim()); }}><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="מראה מקום: ברכות ב ע״א" aria-label="הוספת מקור לשולחן" maxLength={120} data-desk-q /><button className="go" disabled={busy}>{busy ? "טוען" : "הנחה"}</button></form>
        <button type="button" onClick={() => put({ he: "הערה שלי", text: "", k: 2, note: true })}>הערה</button>
        {cards.length > 0 && <><button type="button" onClick={fit}>הכול במסך</button><button type="button" aria-label="התקרבות" onClick={() => { const r = box.current!.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, 1.25); }}>+</button><button type="button" aria-label="התרחקות" onClick={() => { const r = box.current!.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, 0.8); }}>−</button><button type="button" onClick={() => void save()} disabled={busy} data-desk-save>תמונה לשיעור</button></>}
        {undo && <button type="button" onClick={() => { store.set(undo); setUndo(null); }}>החזרת הכרטיס</button>}
        {from && <button type="button" className="go" onClick={() => setFrom(null)} role="status">בחרו כרטיס לחיבור. ביטול</button>}
      </div>
      {pick && <InfoDialog title={`מפרשים על ${pick.c.he}`} onClose={() => setPick(null)}>{!pick.g ? <p role="status">טוענים את המפרשים…</p> : !pick.g.length ? <p>{pick.err ?? "לא נמצאו מפרשים לקטע הזה."}</p> : <ul className="divide-y divide-line">{pick.g.map((g) => <li key={g.en}><button type="button" className="block w-full py-3 text-start" onClick={() => { const x = g.comments[0]; put({ he: `${g.he}, ${pick.c.he}`, text: stripHtml(`${x.dibur ? `${x.dibur}. ` : ""}${x.bodyHtml}`).slice(0, 3000), k: 1 }, pick.c); setPick(null); }} data-desk-pick><b className="font-serif text-xl">{g.he}</b><span className="mt-1 line-clamp-2 text-muted">{stripHtml(g.comments[0].bodyHtml)}</span></button></li>)}</ul>}</InfoDialog>}
    </main>
  );
}
