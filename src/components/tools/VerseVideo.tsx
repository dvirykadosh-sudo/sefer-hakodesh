"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { shareOrDownload } from "@/lib/browser-tools";
import { motionOk } from "@/lib/motion";
import { SCENE_LIST } from "@/data/scenes-list";

const W = 720, H = 1280, SCENES = SCENE_LIST.flatMap(([, l]) => l);
const type = () => (typeof MediaRecorder === "undefined" ? null : ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t)) ?? null);
const ease = (t: number) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };

function lines(x: CanvasRenderingContext2D, words: string[], max: number) {
  const out: string[][] = [[]];
  for (const w of words) { const l = out[out.length - 1]; if (l.length && x.measureText([...l, w].join(" ")).width > max) out.push([w]); else l.push(w); }
  return out;
}
/** פריים אחד: הציור מתקרב לאט, והמילים עולות אחת אחת */
function frame(x: CanvasRenderingContext2D, im: HTMLImageElement, verse: string, ref: string, s: number, total: number) {
  const k = Math.max(W / im.width, H / im.height) * (1.02 + 0.13 * (s / total));
  x.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(8,10,24,.3)"); g.addColorStop(0.3, "rgba(8,10,24,.48)"); g.addColorStop(0.75, "rgba(8,10,24,.52)"); g.addColorStop(1, "rgba(8,10,24,.8)"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const words = verse.split(" "); let f = 72, l: string[][] = [];
  for (; f > 26; f -= 3) { x.font = `700 ${f}px "Frank Ruhl Libre", serif`; l = lines(x, words, W - 110); if (l.length * f * 1.45 < H * 0.6) break; }
  x.direction = "rtl"; x.textAlign = "right"; x.textBaseline = "alphabetic"; x.shadowColor = "rgba(0,0,0,.8)"; x.shadowBlur = 14;
  const step = (total - 3.2) / words.length, sp = x.measureText(" ").width; let n = 0, y = (H - l.length * f * 1.45) / 2 + f - 20;
  for (const row of l) {
    let at = (W + x.measureText(row.join(" ")).width) / 2;
    for (const w of row) { const a = ease((s - 0.5 - n * step) / 0.6); x.globalAlpha = a; x.fillStyle = "#fff6df"; x.fillText(w, at, y + (1 - a) * 18); at -= x.measureText(w).width + sp; n++; }
    y += f * 1.45;
  }
  const e = ease((s - (total - 2.4)) / 0.8); x.globalAlpha = e; x.textAlign = "center"; x.fillStyle = "#f1c877"; x.font = '700 40px "Frank Ruhl Libre", serif'; x.fillRect(W / 2 - 60 * e, y - f * 0.4, 120 * e, 3); x.fillText(ref, W / 2, y + 34);
  x.globalAlpha = 0.85; x.font = '400 26px "Frank Ruhl Libre", serif'; x.fillStyle = "#fff"; x.fillText("ספר הקודש", W / 2, H - 60); x.globalAlpha = 1; x.shadowBlur = 0;
}

/** סרטון פסוק קצר לסטטוס. נוצר כולו בדפדפן, בלי קול */
export default function VerseVideo({ verse, he }: { verse: string; he: string }) {
  const cv = useRef<HTMLCanvasElement>(null), [scene, setScene] = useState<string>(SCENES[0][0]), [busy, setBusy] = useState(0), [msg, setMsg] = useState(""), raf = useRef(0), stop = useRef(false);
  const total = Math.min(20, Math.max(6, 3.2 + verse.split(" ").length * 0.45));
  const load = async () => { const im = new Image(); im.src = `/scenes/${scene}.webp`; await Promise.all([im.decode(), document.fonts.load('700 72px "Frank Ruhl Libre"', "א")]); return im; };
  const play = async (onEnd?: () => void, onPct?: (n: number) => void) => {
    cancelAnimationFrame(raf.current); const im = await load(), x = cv.current?.getContext("2d"); if (!x) return;
    const t0 = performance.now(); let last = -1;
    const tick = () => { const s = (performance.now() - t0) / 1000; frame(x, im, verse, he, Math.min(s, total), total); const p = Math.min(100, Math.round((s / total) * 100)); if (p !== last) onPct?.((last = p)); if (s < total && !stop.current) raf.current = requestAnimationFrame(tick); else onEnd?.(); };
    tick();
  };
  useEffect(() => {
    stop.current = false; let live = true;
    void load().then((im) => { const x = cv.current?.getContext("2d"); if (!live || !x) return; if (motionOk()) void play(); else frame(x, im, verse, he, total, total); }).catch(() => live && setMsg("הציור לא נטען. בחרו ציור אחר."));
    return () => { live = false; stop.current = true; cancelAnimationFrame(raf.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, verse, he]);
  const make = async () => {
    const t = type(), c = cv.current; if (!t || !c || !c.captureStream) return setMsg("הדפדפן הזה אינו יודע ליצור סרטונים. אפשר להוריד תמונה.");
    setBusy(1); setMsg("");
    try {
      const rec = new MediaRecorder(c.captureStream(30), { mimeType: t, videoBitsPerSecond: 3_500_000 }), parts: Blob[] = [];
      rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
      const done = new Promise<void>((r) => { rec.onstop = () => r(); });
      rec.start(500); await play(() => rec.stop(), (n) => setBusy(Math.max(1, n))); await done;
      if (stop.current) return;
      const ext = t.includes("mp4") ? "mp4" : "webm", r = await shareOrDownload(new Blob(parts, { type: t.split(";")[0] }), `verse.${ext}`, he);
      setMsg(r === "shared" ? "הסרטון נשלח." : "הסרטון ירד למכשיר.");
    } catch { setMsg("יצירת הסרטון לא הצליחה. נסו שוב."); } finally { setBusy(0); }
  };
  const still = async () => { const im = await load(), x = cv.current!.getContext("2d")!; cancelAnimationFrame(raf.current); frame(x, im, verse, he, total, total); cv.current!.toBlob((b) => b && void shareOrDownload(b, "verse.jpg", he), "image/jpeg", 0.9); };
  return (
    <div className="vvid" data-verse-video>
      <canvas ref={cv} width={W} height={H} role="img" aria-label={`${verse} ${he}`} />
      <div><p className="font-serif text-2xl leading-relaxed">{verse} <span className="text-lg text-muted">({he})</span></p><p className="mt-2 text-muted">{Math.round(total)} שניות, לאורך, בלי קול. צריך להשאיר את הדף פתוח בזמן ההכנה.</p>
        <div className="mt-4 flex flex-wrap gap-3"><button type="button" className="btn btn-1" disabled={!!busy} onClick={() => void make()} data-make-video><Icon name="share" /> {busy ? `מכין, ${busy}%` : "הכנת הסרטון"}</button><button type="button" className="btn btn-2" disabled={!!busy} onClick={() => void play()}><Icon name="repeat" /> הצגה מחדש</button><button type="button" className="btn btn-2" disabled={!!busy} onClick={() => void still()}><Icon name="image" /> כתמונה</button></div>
        <p role="status" className="mt-3 min-h-7">{msg}</p><p className="mb-2 mt-3 text-lg font-semibold">הציור</p>
        <div className="vvid-s" role="group" aria-label="הציור">{SCENES.map(([k, t]) => <button key={k} type="button" disabled={!!busy} aria-pressed={k === scene} aria-label={t} title={t} onClick={() => setScene(k)}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`/scenes/${k}-s.webp`} alt="" loading="lazy" /></button>)}</div>
      </div>
    </div>
  );
}
