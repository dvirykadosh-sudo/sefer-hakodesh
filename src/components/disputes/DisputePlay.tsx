"use client";

import { useEffect, useRef, useState } from "react";
import { createLocalStore } from "@/lib/local-store";
import { positionColor, type DisputeDTO } from "@/lib/disputes";
import { shareOrDownload } from "@/lib/browser-tools";
import { toast } from "@/lib/toast";

const levelStore = createLocalStore<{ n: number }>("sefer:dispute-level", { n: 3 });
/** כמה עמוק: קל, בינוני, עיון. מסתיר חלקים מאותו דף */
export function Levels() {
  const { n } = levelStore.use(), box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.closest("main")?.setAttribute("data-lvl", String(n)); }, [n]);
  return (
    <div ref={box} className="lvl no-print" role="group" aria-label="רמת הלימוד" data-levels>
      {([[1, "קל", "בקצרה, במילים פשוטות"], [2, "בינוני", "השיטות והנפקא מינה"], [3, "עיון", "הלשון, הדורות והשאלות"]] as const).map(([k, t, x]) => (
        <button key={k} type="button" aria-pressed={n === k} onClick={() => levelStore.set({ n: k })}><b>{t}</b><span>{x}</span></button>
      ))}
    </div>
  );
}

const names = (d: DisputeDTO, i: number) => d.positions[i].holders.map((h) => h.nameHe).join(", ");

/** מאזניים: נוטים לפי מספר המחזיקים בשיטה במפה. לא הכרעה */
export function DisputeScales({ d }: { d: DisputeDTO }) {
  const [ab, setAb] = useState<[number, number]>([0, 1]);
  const [on, setOn] = useState(false), ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); o.disconnect(); } }, { threshold: 0.4 }); if (ref.current) o.observe(ref.current); return () => o.disconnect(); }, []);
  if (d.positions.length < 2) return null;
  const [a, b] = ab, na = d.positions[a].holders.length, nb = d.positions[b].holders.length;
  const deg = on ? Math.max(-14, Math.min(14, (na - nb) * 7)) : 0; // חיובי: הצד הימני כבד
  const pan = (x: number, i: number, n: number, s: number) => (
    <g className="sc-p" style={{ transform: `translateY(${s * Math.sin((deg * Math.PI) / 180) * 170}px)` }}>
      <path d={`M${x} 92L${x - 52} 178M${x} 92L${x + 52} 178`} stroke="var(--gold)" strokeWidth="2" fill="none" />
      {Array.from({ length: n }, (_, k) => <rect key={k} x={x - 30} y={166 - k * 17} width="60" height="14" rx="3" fill={positionColor(i)} stroke="var(--bg)" />)}
      <path d={`M${x - 62} 180h124c-8 24-34 32-62 32s-54-8-62-32z`} fill="#b98a35" />
    </g>
  );
  return (
    <div ref={ref} className="sc" data-dispute-scales>
      <svg viewBox="0 0 520 300" role="img" aria-label={`${names(d, a)}: ${na}. ${names(d, b)}: ${nb}`}>
        <path d="M252 70h16l6 190h-28zM190 262h140l14 22H176z" fill="#a87a2c" />
        <g className="sc-b" style={{ transform: `rotate(${deg}deg)` }}><rect x="80" y="84" width="360" height="10" rx="5" fill="#c79a43" /></g>
        <circle cx="260" cy="82" r="13" fill="#e0b862" />
        {pan(432, a, na, 1)}{pan(88, b, nb, -1)}
      </svg>
      <div className="sc-n">
        <span style={{ borderColor: positionColor(a) }}><b>{names(d, a)}</b></span>
        <span style={{ borderColor: positionColor(b) }}><b>{names(d, b)}</b></span>
      </div>
      {d.positions.length > 2 && (
        <div className="sc-c" role="group" aria-label="איזה זוג שוקלים">
          {d.positions.flatMap((_, i) => d.positions.slice(i + 1).map((__, k) => [i, i + 1 + k] as [number, number])).map(([x, y]) => (
            <button key={`${x}${y}`} type="button" aria-pressed={a === x && b === y} onClick={() => setAb([x, y])}>{d.positions[x].label} מול {d.positions[y].label}</button>
          ))}
        </div>
      )}
      <p className="sc-m">המאזניים סופרים רק מי מופיע אצלנו בכל שיטה. ההלכה אינה נקבעת כך.</p>
    </div>
  );
}

const bare = (w: string) => w.replace(/[^א-ת]/g, "");
const root = (w: string) => { const b = bare(w); return b.length > 3 ? b.replace(/^[והבלכמש]/, "") : b; };
function Words({ text, other, c }: { text: string; other: Set<string>; c: string }) {
  return <>{text.split(/(\s+)/).map((w, i) => { const b = root(w); return b.length < 3 ? w : other.has(b) ? <u key={i}>{w}</u> : <mark key={i} style={{ background: `color-mix(in oklab, ${c} 24%, transparent)` }}>{w}</mark>; })}</>;
}
/** שני מפרשים זה מול זה: המשותף בקו, והשונה בצבע. בטלפון מחליקים מצד לצד */
export function CompareTwo({ d }: { d: DisputeDTO }) {
  const all = d.positions.flatMap((p, i) => p.holders.map((h) => ({ i, k: `${i}:${h.slug}`, he: h.nameHe, l: p.label, x: h.quote || p.summary })));
  const [a, setA] = useState(all[0]?.k), [b, setB] = useState(all.find((x) => x.i === 1)?.k ?? all[1]?.k);
  if (all.length < 2) return null;
  const A = all.find((x) => x.k === a)!, B = all.find((x) => x.k === b)!;
  const sets = [B, A].map((z) => new Set(z.x.split(/\s+/).map(root)));
  return (
    <section className="cmpt" aria-labelledby="cmp-h" data-compare-two>
      <h2 id="cmp-h">מילה מול מילה</h2>
      <p className="cmpt-k"><u>מילה עם קו</u> נמצאת אצל שניהם, <mark>מילה בצבע</mark> רק אצל אחד.</p>
      <div className="cmpt-r" role="region" aria-label="שני המפרשים, זה מול זה" tabIndex={0}>
        {[A, B].map((z, n) => (
          <div key={n} style={{ ["--c" as string]: positionColor(z.i) }}>
            <select value={z.k} onChange={(e) => (n ? setB : setA)(e.target.value)} aria-label={n ? "המפרש השני" : "המפרש הראשון"}>
              {all.map((o) => <option key={o.k} value={o.k}>{o.he} ({o.l})</option>)}
            </select>
            <p data-words><Words text={z.x} other={sets[n]} c={positionColor(z.i)} /></p>
          </div>
        ))}
      </div>
    </section>
  );
}

/** כרטיס מחלוקת לשיתוף, בעיצוב של דף דפוס */
export function DisputeCardButton({ d }: { d: DisputeDTO }) {
  const make = async () => {
    await Promise.all([document.fonts.load('900 60px "Frank Ruhl Libre"', "א"), document.fonts.load('400 34px "Frank Ruhl Libre"', "א")]).catch(() => undefined);
    const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const c = cv.getContext("2d")!, F = '"Frank Ruhl Libre", serif', css = getComputedStyle(document.documentElement);
    c.fillStyle = "#f6eeda"; c.fillRect(0, 0, W, H); c.strokeStyle = "#5a3b1e"; c.lineWidth = 6; c.strokeRect(40, 40, W - 80, H - 80); c.lineWidth = 1.5; c.strokeRect(54, 54, W - 108, H - 108);
    c.direction = "rtl"; c.textAlign = "center"; c.fillStyle = "#2a1c10";
    const wrap = (t: string, w: number) => { const o: string[] = []; let l = ""; for (const x of t.split(/\s+/)) { if (c.measureText(`${l} ${x}`).width > w && l) { o.push(l); l = x; } else l = l ? `${l} ${x}` : x; } o.push(l); return o; };
    const put = (t: string, x: number, y: number, w: number, s: number, wt: number, lh = 1.3, max = 99) => { c.font = `${wt} ${s}px ${F}`; let L = wrap(t, w); if (L.length > max) { L = L.slice(0, max); L[max - 1] = `${L[max - 1].replace(/[\s,.;:]+$/, "")}…`; } L.forEach((l, i) => c.fillText(l, x, y + i * s * lh)); return y + L.length * s * lh; };
    c.fillStyle = "#8c2f2a"; put(`מחלוקת ב${d.heRef}`, W / 2, 125, 900, 34, 600);
    c.fillStyle = "#2a1c10"; let y = put(d.topic, W / 2, 205, 880, 58, 900, 1.15, 3) + 14;
    y = put(d.question, W / 2, y, 860, 36, 400, 1.35, 4) + 6;
    c.fillRect(110, y, W - 220, 3); c.fillRect(110, y + 7, W - 220, 1);
    const ps = d.positions.slice(0, 4), two = ps.length === 2, bottom = H - 150;
    const rowH = (bottom - y - 40) / (two ? 1 : ps.length);
    ps.forEach((p, i) => {
      const x = two ? (i ? 305 : 775) : W / 2, w = two ? 400 : 860, y0 = y + 80 + (two ? 0 : i * rowH);
      const m = /--pos-\w/.exec(positionColor(i)); c.fillStyle = (m && css.getPropertyValue(m[0]).trim()) || "#2f4a6b"; c.fillRect(x - w / 2, y0 - 42, w, 6);
      c.fillStyle = "#8c2f2a"; const y1 = put(p.holders.map((h) => h.nameHe).join(", "), x, y0 + 14, w, 42, 800, 1.15, 2);
      c.fillStyle = "#2a1c10"; const s = two ? (Math.max(...ps.map((q) => q.summary.length)) < 130 ? 46 : 36) : 28; put(p.summary, x, y1 + 8, w, s, 400, 1.4, Math.max(2, Math.floor((y0 + rowH - 60 - y1) / (s * 1.4))));
    });
    if (two) { c.fillStyle = "#5a3b1e"; c.fillRect(W / 2, y + 44, 1.5, bottom - y - 60); }
    c.fillStyle = "#5a3b1e"; put("ספר הקודש", W / 2, H - 82, 800, 32, 700);
    cv.toBlob((bl) => bl && void shareOrDownload(bl, "dispute.png", d.topic).catch(() => toast("לא הצלחנו להכין את התמונה", "⚠️")), "image/png");
  };
  return <button type="button" onClick={() => void make()} className="press rounded-lg border border-line px-3 py-1.5 text-sm hover:border-accent" data-dispute-card-image>כרטיס לשיתוף</button>;
}
