"use client";

import { useEffect, useRef, useState } from "react";
import { shareOrDownload } from "@/lib/browser-tools";
import { hdate, utc } from "@/lib/hebrew-year";

const SIZES: [string, string, number, number][] = [["pc", "מחשב", 2560, 1440], ["wide", "מסך רחב", 3440, 1440], ["phone", "טלפון", 1170, 2532], ["tablet", "טאבלט", 2048, 2732]];
/** מצייר את הרקע במכשיר עצמו. באמצע הציור לא כותבים, כדי שהסמלים שעל שולחן העבודה יישארו קריאים */
export default function Wallpaper({ list, now, week }: { list: { id: string; he: string; img: string }[]; now: string; week: string }) {
  const [id, setId] = useState(now), [size, setSize] = useState("pc"), [text, setText] = useState(true), cv = useRef<HTMLCanvasElement>(null), [ok, setOk] = useState(false), p = list.find((x) => x.id === id) ?? list[0], [, , W, H] = SIZES.find((s) => s[0] === size)!;
  useEffect(() => { if (innerWidth < 640) setSize("phone"); }, []);
  useEffect(() => {
    let on = true; setOk(false); const im = new Image(); im.src = `/scenes/${p.img}.webp`;
    void Promise.all([im.decode(), document.fonts.load('700 80px "Frank Ruhl Libre"').catch(() => undefined)]).then(() => {
      const c = cv.current; if (!on || !c) return; c.width = W; c.height = H; const g = c.getContext("2d")!, r = Math.max(W / im.width, H / im.height); g.imageSmoothingQuality = "high"; g.drawImage(im, (W - im.width * r) / 2, (H - im.height * r) / 2, im.width * r, im.height * r);
      if (text) { const s = Math.min(W, H) / 1440, tall = H > W, y = tall ? H * 0.8 : H - 190 * s; const k = g.createLinearGradient(0, y - 320 * s, 0, H); k.addColorStop(0, "rgba(6,10,26,0)"); k.addColorStop(1, "rgba(6,10,26,.82)"); g.fillStyle = k; g.fillRect(0, y - 320 * s, W, H); g.direction = "rtl"; g.textAlign = tall ? "center" : "right"; const x = tall ? W / 2 : W - 110 * s; g.fillStyle = "#fff"; g.font = `700 ${120 * s}px "Frank Ruhl Libre"`; g.fillText(`פרשת ${p.he}`, x, y, W * 0.86); if (p.id === now) { g.fillStyle = "#ffe0a0"; g.font = `500 ${50 * s}px "Frank Ruhl Libre"`; g.fillText(`שבת, ${new Intl.DateTimeFormat("he-IL-u-ca-hebrew", { day: "numeric", month: "long", timeZone: "UTC" }).format(utc(week)).replace(/^\d+/, () => heb(hdate(utc(week)).d))}`, x, y + 78 * s, W * 0.86); } }
      setOk(true);
    }, () => undefined);
    return () => { on = false; };
  }, [p, W, H, text, now, week]);
  const save = () => cv.current?.toBlob((b) => b && void shareOrDownload(b, `parasha-${p.id}-${size}.jpg`, `רקע לפרשת ${p.he}`), "image/jpeg", 0.92);
  const tab = (a: boolean) => `press min-h-12 rounded-lg border px-5 font-semibold ${a ? "border-accent bg-accent text-bg" : "border-line bg-surface"}`;
  return (
    <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]" data-wallpaper={ok ? size : ""}>
      <div className={W > H ? "" : "mx-auto w-full max-w-xs"}><canvas ref={cv} className="wpp" style={{ aspectRatio: `${W} / ${H}` }} role="img" aria-label={`רקע לפרשת ${p.he}`} /></div>
      <div className="grid gap-6"><fieldset><legend className="mb-2 font-semibold">לאיזה מסך</legend><div className="flex flex-wrap gap-2">{SIZES.map(([k, t]) => <button key={k} type="button" aria-pressed={size === k} className={tab(size === k)} onClick={() => setSize(k)}>{t}</button>)}</div></fieldset>
        <label className="font-semibold">הפרשה<select value={id} onChange={(e) => setId(e.target.value)} className="mt-2 block min-h-12 w-full rounded-lg border border-line bg-surface px-3 font-normal">{list.map((x) => <option key={x.id} value={x.id}>{x.he}{x.id === now ? ", השבוע" : ""}</option>)}</select></label>
        <label className="flex min-h-11 items-center gap-3 font-semibold"><input type="checkbox" className="h-5 w-5" checked={text} onChange={(e) => setText(e.target.checked)} />עם שם הפרשה</label>
        <button type="button" className="btn btn-1" onClick={save} disabled={!ok} data-wall-save>הורדת הרקע</button>
        <p className="leading-relaxed text-muted">אתר לא יכול להחליף לבד את רקע המחשב. בכל שבוע נכנסים לכאן והציור כבר התחלף לפרשה החדשה.</p></div>
    </div>
  );
}
const heb = (n: number) => ["", "א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ז׳", "ח׳", "ט׳", "י׳", "י״א", "י״ב", "י״ג", "י״ד", "ט״ו", "ט״ז", "י״ז", "י״ח", "י״ט", "כ׳", "כ״א", "כ״ב", "כ״ג", "כ״ד", "כ״ה", "כ״ו", "כ״ז", "כ״ח", "כ״ט", "ל׳"][n] ?? String(n);
