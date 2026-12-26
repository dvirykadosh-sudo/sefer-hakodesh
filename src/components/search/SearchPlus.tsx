"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import MiniCover from "@/components/ui/MiniCover";
import { CORPORA, CORPUS_LABELS, CORPUS_STYLE, type Corpus } from "@/lib/catalog";
import { parseUrlRef, studyHref } from "@/lib/refs";
import type { SearchHit } from "@/lib/search";
import WORDS from "@/data/word-cloud.json";
import { loadContext, type Ctx } from "./HitContext";

/** כתובת ללימוד עם המילה שחיפשו, כדי שתודגש גם בדף שנפתח */
export const withWord = (studyRef: string, q: string) => {
  const w = q.replace(/["״'׳]/g, "").replace(/(^|\s)-\S+/g, " ").trim().slice(0, 60);
  return studyHref(studyRef) + (w ? `?hl=${encodeURIComponent(w)}` : "");
};

const corpusOf = (r: string | null): Corpus | null => (r ? (parseUrlRef(r)?.book?.corpus ?? null) : null);

/** התוצאות בעמודות, עמודה וצבע לכל תחום */
export function HitColumns({ hits, q }: { hits: SearchHit[]; q: string }) {
  const cols = CORPORA.map((c) => [c, hits.filter((h) => corpusOf(h.studyRef) === c)] as const).filter(([, l]) => l.length);
  const rest = hits.filter((h) => !corpusOf(h.studyRef));
  return (
    <div className="hc" data-hit-columns>
      {cols.map(([c, l]) => (
        <section key={c} style={{ ["--c" as string]: CORPUS_STYLE[c].color }} aria-label={CORPUS_LABELS[c]}>
          <h2>{CORPUS_LABELS[c]} <span>{l.length}</span></h2>
          <ul>{l.map((h) => (
            <li key={h.ref}><Link href={withWord(h.studyRef!, q)}><b>{h.heRef}</b>{h.snippet && <span className="search-snippet" dangerouslySetInnerHTML={{ __html: h.snippet }} />}</Link></li>
          ))}</ul>
        </section>
      ))}
      {rest.length > 0 && <section aria-label="אחר"><h2>אחר <span>{rest.length}</span></h2><ul>{rest.map((h) => <li key={h.ref}><a href={h.sefariaUrl} target="_blank" rel="noopener noreferrer"><b>{h.heRef}</b>{h.snippet && <span className="search-snippet" dangerouslySetInnerHTML={{ __html: h.snippet }} />}</a></li>)}</ul></section>}
    </div>
  );
}

/** המקור בצד, בלי לעזוב את הרשימה; החיצים עוברים בין התוצאות */
export function HitPreview({ hits, at, q, onAt, onClose }: { hits: SearchHit[]; at: number; q: string; onAt: (i: number) => void; onClose: () => void }) {
  const hit = hits[at];
  const [got, setGot] = useState<{ ref: string; ctx?: Ctx; error?: string } | null>(null);
  const [full, setFull] = useState(false);
  const box = useRef<HTMLElement>(null);
  const ref = hit?.studyRef ?? "";
  useEffect(() => {
    document.documentElement.setAttribute("data-peek", "");
    return () => document.documentElement.removeAttribute("data-peek");
  }, []);
  useEffect(() => {
    if (!ref) return;
    let live = true;
    const t = setTimeout(() => loadContext(ref, 4).then((ctx) => live && setGot({ ref, ctx }), (e: Error) => live && setGot({ ref, error: e.message })), 120);
    return () => { live = false; clearTimeout(t); };
  }, [ref]);
  useEffect(() => {
    const go = (d: number) => {
      const n = Math.max(0, Math.min(hits.length - 1, at + d));
      onAt(n);
      document.querySelectorAll<HTMLElement>("[data-hit]")[n]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    };
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "ArrowDown" || e.key === "ArrowLeft") { e.preventDefault(); go(1); }
      else if (e.key === "ArrowUp" || e.key === "ArrowRight") { e.preventDefault(); go(-1); }
      else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [at, hits.length, onAt, onClose]);
  if (!hit) return null;
  const now = got?.ref === ref ? got : null;
  return (
    <aside ref={box} className="hp no-print" data-hit-preview data-full={full || undefined} aria-label={`תצוגת המקור: ${hit.heRef}`}>
      <div className="hp-h">
        {hit.studyRef && <MiniCover urlRef={hit.studyRef} className="!w-11 shrink-0" />}
        <b className="min-w-0 flex-1 font-serif text-lg leading-tight">{hit.heRef}</b>
        <button type="button" onClick={onClose} aria-label="סגירת התצוגה" className="min-h-11 min-w-11">✕</button>
      </div>
      <div className="hp-b" aria-live="polite">
        {now?.ctx ? now.ctx.segments.map((s) => <p key={s.n} data-on={s.n === now.ctx!.focus || undefined}><i>{s.label}</i> <span className="sefaria-html" dangerouslySetInnerHTML={{ __html: s.html }} /></p>)
          : now?.error || !ref ? <p className="text-muted">{now?.error ?? "למקור הזה אין דף לימוד באתר."}</p>
          : <div className="space-y-3">{[0, 1, 2, 3].map((i) => <div key={i} className="shimmer h-10 rounded" />)}</div>}
      </div>
      <div className="hp-f">
        <button type="button" disabled={at === 0} onClick={() => onAt(at - 1)} className="btn btn-2">הקודמת</button>
        <span className="tabular-nums text-sm text-muted">{at + 1} מתוך {hits.length}</span>
        <button type="button" disabled={at >= hits.length - 1} onClick={() => onAt(at + 1)} className="btn btn-2" data-next-hit>הבאה</button>
        <button type="button" onClick={() => setFull((v) => !v)} aria-pressed={full} className="btn btn-3">{full ? "הקטנה" : "מסך מלא"}</button>
        {hit.studyRef && <Link href={withWord(hit.studyRef, q)} className="btn btn-1">לדף הלימוד</Link>}
      </div>
    </aside>
  );
}

/** ענן מילים: הגודל לפי מספר ההופעות בתנ״ך */
export function TopicCloud({ onPick }: { onPick: (w: string) => void }) {
  const max = Math.max(...WORDS.map((w) => w[1] as number)), min = Math.min(...WORDS.map((w) => w[1] as number));
  return (
    <section aria-labelledby="cloud-h" data-topic-cloud>
      <h2 id="cloud-h" className="font-serif text-2xl font-bold">ענן מילים</h2>
      <p className="mt-1 text-sm text-muted">ככל שהמילה גדולה, היא מופיעה בתנ״ך יותר פעמים.</p>
      <div className="wc">
        <svg viewBox="0 0 800 400" preserveAspectRatio="none" aria-hidden><path d="M120 330C20 330-10 220 70 180 40 90 170 40 240 90 290 10 440 0 500 70 590 20 710 70 700 160 800 180 810 320 690 330Z" /></svg>
        <ul>{WORDS.map(([w, n]) => (
          <li key={w as string}><button type="button" onClick={() => onPick(w as string)} title={`${(n as number).toLocaleString("he")} פעמים בתנ״ך, גם עם ו׳, ה׳, ב׳, כ׳, ל׳ בתחילתה`} style={{ fontSize: `${(1 + 1.7 * Math.sqrt(((n as number) - min) / (max - min))).toFixed(2)}rem` }}>{w}</button></li>
        ))}</ul>
      </div>
    </section>
  );
}

const LETTERS = [..."אבגדהוזחטיכלמנסעפצקרשתךםןףץ"];
const FONTS = ['700 72px "IBM Plex Sans Hebrew", sans-serif', '700 72px "Frank Ruhl Libre", serif', "400 72px Arial, sans-serif"];
const N = 18;
type Shape = { g: Float32Array; h: number; w: number; top: number };
/** צורת האות: רשת מטושטשת של 18×18, וגם הגובה, הרוחב והמקום ביחס לשורה */
function shapeOf(d: Uint8ClampedArray, W: number, H: number, line: [number, number]): Shape | null {
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 90) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 <= x0 || y1 <= y0) return null;
  const s = Math.max(x1 - x0, y1 - y0) + 1, ox = (s - (x1 - x0)) / 2, oy = (s - (y1 - y0)) / 2, g = new Float32Array(N * N);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (d[(y * W + x) * 4 + 3] > 90) {
    const gx = Math.min(N - 1, Math.floor(((x - x0 + ox) / s) * N)), gy = Math.min(N - 1, Math.floor(((y - y0 + oy) / s) * N));
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const i = gx + a, j = gy + b; if (i >= 0 && j >= 0 && i < N && j < N) g[j * N + i] = Math.max(g[j * N + i], Math.exp(-(a * a + b * b) / 2.2)); }
  }
  const len = Math.sqrt(g.reduce((t, v) => t + v * v, 0)) || 1;
  const L = line[1] - line[0];
  return { g: g.map((v) => v / len), h: (y1 - y0) / L, w: (x1 - x0) / L, top: (y0 - line[0]) / L };
}
let models: [string, Shape][] | null = null;
function getModels(): [string, Shape][] {
  if (models) return models;
  const c = document.createElement("canvas"); c.width = 160; c.height = 160;
  const x = c.getContext("2d", { willReadFrequently: true })!;
  const out: [string, Shape][] = [];
  for (const f of FONTS) {
    x.font = f; x.textAlign = "center";
    const m = x.measureText("ה"), top = 105 - m.actualBoundingBoxAscent;
    for (const l of LETTERS) { x.clearRect(0, 0, 160, 160); x.fillText(l, 80, 105); const s = shapeOf(x.getImageData(0, 0, 160, 160).data, 160, 160, [top, 105]); if (s) out.push([l, s]); }
  }
  return (models = out);
}
export function guess(s: Shape): string[] {
  const best = new Map<string, number>();
  for (const [l, m] of getModels()) {
    let dot = 0;
    for (let i = 0; i < s.g.length; i++) dot += s.g[i] * m.g[i];
    const score = dot - 0.28 * Math.min(1, Math.abs(s.h - m.h)) - 0.2 * Math.min(1, Math.abs(s.w - m.w)) - 0.18 * Math.min(1, Math.abs(s.top - m.top));
    best.set(l, Math.max(best.get(l) ?? -9, score));
  }
  return [...best].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([l]) => l);
}

/** ציור אות באצבע: המכשיר מציע את האותיות הדומות, ובוחרים */
export function FingerWrite({ onText }: { onText: (w: string) => void }) {
  const cv = useRef<HTMLCanvasElement>(null), pen = useRef<[number, number] | null>(null), t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [word, setWord] = useState("");
  const [opts, setOpts] = useState<string[]>([]);
  const at = (e: React.PointerEvent): [number, number] => { const r = cv.current!.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 280, ((e.clientY - r.top) / r.height) * 220]; };
  const wipe = () => { cv.current?.getContext("2d")?.clearRect(0, 0, 280, 220); setOpts([]); };
  const read = () => {
    const x = cv.current?.getContext("2d", { willReadFrequently: true });
    const s = x && shapeOf(x.getImageData(0, 0, 280, 220).data, 280, 220, [55, 155]);
    setOpts(s ? guess(s) : []);
  };
  const line = (a: [number, number], b: [number, number]) => {
    const x = cv.current!.getContext("2d", { willReadFrequently: true })!;
    x.lineWidth = 13; x.lineCap = "round"; x.strokeStyle = getComputedStyle(cv.current!).color;
    x.beginPath(); x.moveTo(...a); x.lineTo(b[0] + 0.1, b[1]); x.stroke();
  };
  return (
    <details className="fw" data-finger>
      <summary className="btn btn-3 -ms-2">לכתוב באצבע</summary>
      <div className="fw-in">
        <div className="relative">
          <canvas ref={cv} width={280} height={220} aria-label="משטח לכתיבת אות" role="img" className="fw-c"
            onPointerDown={(e) => { clearTimeout(t.current); e.currentTarget.setPointerCapture(e.pointerId); const q = at(e); pen.current = q; line(q, q); }}
            onPointerMove={(e) => { if (!pen.current) return; const q = at(e); line(pen.current, q); pen.current = q; }}
            onPointerUp={() => { pen.current = null; t.current = setTimeout(read, 450); }} onPointerCancel={() => { pen.current = null; }} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted">{opts.length ? "איזו אות כתבתם?" : "כתבו אות דפוס אחת בין שני הקווים."}</p>
          <div className="fw-o" aria-live="polite">{opts.map((l, i) => <button key={l} type="button" data-first={i === 0 || undefined} onClick={() => { setWord((w) => w + l); wipe(); }}>{l}</button>)}</div>
          {word && <p className="mt-3 font-serif text-3xl font-bold" data-finger-word>{word}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {word && <button type="button" className="btn btn-1" onClick={() => onText(word.trim())}>חיפוש</button>}
            {word && <button type="button" className="btn btn-2" onClick={() => setWord((w) => w + " ")}>רווח</button>}
            {word && <button type="button" className="btn btn-2" onClick={() => setWord((w) => w.slice(0, -1))}>מחיקת אות</button>}
            <button type="button" className="btn btn-3" onClick={wipe}>ניקוי הלוח</button>
          </div>
        </div>
      </div>
    </details>
  );
}
