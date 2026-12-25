"use client";

import { useEffect, useRef, useState } from "react";
import { SCENE_LIST } from "@/data/scenes-list";
import { shareOrDownload } from "@/lib/browser-tools";
import { saveBlob } from "@/lib/save-blob";
import { toast } from "@/lib/toast";

const SIZES: [string, string, number, number][] = [["square", "ריבוע", 1080, 1080], ["status", "סטטוס", 1080, 1920], ["wide", "רוחב", 1600, 900], ["print", "לתלייה", 1754, 2480]];
const STYLES: [string, string][] = [["dark", "אור על ציור"], ["band", "פס כהה"], ["klaf", "קלף"], ["frame", "מסגרת זהב"], ["light", "ציור בהיר"], ["plain", "דיו על לבן"]];
const FIELD = "mt-1 block w-full rounded-lg border border-line bg-surface px-3 text-lg";

function wrap(x: CanvasRenderingContext2D, text: string, max: number): string[] {
  const out: string[] = []; let line = "";
  for (const w of text.trim().split(/\s+/)) { const t = line ? `${line} ${w}` : w; if (line && x.measureText(t).width > max) { out.push(line); line = w; } else line = t; }
  return line ? [...out, line] : out;
}
async function draw(c: HTMLCanvasElement, o: { scene: string; size: number; style: string; text: string; from: string; to: string }) {
  const [, , W, H] = SIZES[o.size], im = new Image(); im.src = `/scenes/${o.scene}.webp`;
  await Promise.all([im.decode(), document.fonts.load('700 80px "Frank Ruhl Libre"', "אָ")]);
  c.width = W; c.height = H;
  const x = c.getContext("2d")!, u = Math.min(W, H) / 1080, plain = o.style === "plain", klaf = o.style === "klaf", light = o.style === "light";
  const top = klaf || plain ? H * 0.42 : H, k = Math.max(W / im.width, top / im.height);
  x.fillStyle = plain ? "#fff" : klaf ? "#efdfb9" : "#0f1a34"; x.fillRect(0, 0, W, H);
  x.save(); x.beginPath(); x.rect(0, 0, W, top); x.clip(); x.drawImage(im, (W - im.width * k) / 2, (top - im.height * k) / 2, im.width * k, im.height * k); x.restore();
  if (o.style === "dark" || o.style === "frame") { x.fillStyle = "rgba(8,12,28,.62)"; x.fillRect(0, 0, W, H); }
  if (light) { x.fillStyle = "rgba(252,247,234,.82)"; x.fillRect(0, 0, W, H); }
  if (o.style === "frame") { x.strokeStyle = "#e0b964"; x.lineWidth = 5 * u; x.strokeRect(44 * u, 44 * u, W - 88 * u, H - 88 * u); x.lineWidth = 1.5 * u; x.strokeRect(60 * u, 60 * u, W - 120 * u, H - 120 * u); }
  x.direction = "rtl"; x.textAlign = "center"; x.textBaseline = "middle";
  const dark = klaf || plain || light, ink = dark ? "#24160a" : "#fbf3df", box = klaf || plain ? H * 0.5 : o.style === "band" ? H * 0.46 : H * 0.66, mid = klaf || plain ? H * 0.7 : o.style === "band" ? H * 0.72 : H / 2;
  let f = 128 * u, lines: string[] = [];
  for (; f > 26 * u; f -= 4 * u) { x.font = `700 ${f}px "Frank Ruhl Libre", serif`; lines = wrap(x, o.text, W * 0.8); if (lines.length * f * 1.35 < box - 150 * u && lines.every((l) => x.measureText(l).width <= W * 0.84)) break; }
  if (o.style === "band") { const h = Math.max(lines.length * f * 1.35 + 230 * u, H * 0.3); x.fillStyle = "rgba(8,12,28,.84)"; x.fillRect(0, mid - h / 2, W, h); }
  const y0 = mid - ((lines.length - 1) * f * 1.35) / 2 - 16 * u; x.fillStyle = ink; lines.forEach((l, i) => x.fillText(l, W / 2, y0 + i * f * 1.35));
  const end = y0 + (lines.length - 0.5) * f * 1.35; x.font = `400 ${36 * u}px "Frank Ruhl Libre", serif`; x.fillStyle = dark ? "#5a3c18" : "#f2d28c"; if (o.from) x.fillText(o.from, W / 2, end + 40 * u);
  if (o.to) { x.font = `700 ${42 * u}px "Frank Ruhl Libre", serif`; x.fillText(o.to, W / 2, end + 98 * u); }
}

/** תמונה עם פסוק. הכול נוצר בדפדפן, ושום טקסט לא נשלח */
export default function VerseCard({ verses, start }: { verses: [string, string][]; start?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), [scene, setScene] = useState(start ?? "olive"), [size, setSize] = useState(0), [style, setStyle] = useState("dark"), [v, setV] = useState(0), [text, setText] = useState(verses[0][0]), [from, setFrom] = useState(verses[0][1]), [to, setTo] = useState("");
  const [err, setErr] = useState(false);
  useEffect(() => { let off = false; const t = setTimeout(() => { if (ref.current) draw(ref.current, { scene, size, style, text, from, to }).then(() => !off && setErr(false), () => !off && setErr(true)); }, 120); return () => { off = true; clearTimeout(t); }; }, [scene, size, style, text, from, to]);
  const save = (share: boolean) => ref.current?.toBlob((b) => { const n = `verse-${scene}-${SIZES[size][0]}.jpg`; if (b && share) void shareOrDownload(b, n, "פסוק מאתר ספר הקודש"); else if (b) { saveBlob(b, n); toast("התמונה ירדה למכשיר"); } else toast("התמונה לא נוצרה. נסו שוב."); }, "image/jpeg", 0.93);
  const B = "press min-h-12 rounded-lg border border-line bg-surface px-4 font-semibold hover:border-accent aria-pressed:border-accent aria-pressed:text-accent";
  return (
    <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_1.1fr]" data-verse-card>
      <div className="lg:sticky lg:top-24"><canvas ref={ref} role="img" aria-label={`תצוגה מקדימה: ${text}`} className="mx-auto max-h-[70vh] w-auto max-w-full rounded-xl shadow-2xl" />{err && <p role="alert" className="mt-3">הציור לא נטען. בחרו ציור אחר או נסו שוב.</p>}
        <div className="mt-5 grid grid-cols-2 gap-3"><button type="button" onClick={() => save(false)} className="press min-h-12 rounded-lg bg-accent px-6 text-lg font-semibold text-bg">הורדה</button><button type="button" onClick={() => save(true)} className="press min-h-12 rounded-lg border border-line bg-surface px-6 text-lg font-semibold hover:border-accent">שיתוף</button></div></div>
      <div className="space-y-7">
        <label className="block text-lg">פסוק מוכן<select className={`${FIELD} min-h-12`} value={v} onChange={(e) => { const n = Number(e.target.value); setV(n); setText(verses[n][0]); setFrom(verses[n][1]); }}>{verses.map(([t, f], i) => <option key={i} value={i}>{f}: {t}</option>)}</select></label>
        <label className="block text-lg">או כתבו בעצמכם<textarea className={`${FIELD} py-2`} rows={3} maxLength={260} value={text} onChange={(e) => { setText(e.target.value); setFrom(""); }} /></label>
        <div className="grid gap-4 sm:grid-cols-2"><label className="block text-lg">מקור<input className={`${FIELD} min-h-12`} maxLength={40} value={from} onChange={(e) => setFrom(e.target.value)} /></label><label className="block text-lg">שם או ברכה<input className={`${FIELD} min-h-12`} maxLength={40} placeholder="מזל טוב למשפחת לוי" value={to} onChange={(e) => setTo(e.target.value)} /></label></div>
        <div role="group" aria-label="גודל" className="flex flex-wrap gap-2">{SIZES.map(([id, t], i) => <button key={id} type="button" className={B} aria-pressed={size === i} onClick={() => setSize(i)}>{t}</button>)}</div>
        <div role="group" aria-label="עיצוב" className="flex flex-wrap gap-2">{STYLES.map(([id, t]) => <button key={id} type="button" className={B} aria-pressed={style === id} onClick={() => setStyle(id)}>{t}</button>)}</div>
        <div role="group" aria-label="ציור" className="grid grid-cols-4 gap-2 sm:grid-cols-6">{SCENE_LIST.flatMap(([, l]) => l).map(([id, t]) => <button key={id} type="button" aria-label={t} aria-pressed={scene === id} className="land-btn press" onClick={() => setScene(id)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/scenes/${id}-s.webp`} alt="" width={800} height={450} loading="lazy" /></button>)}</div>
      </div>
    </div>
  );
}
