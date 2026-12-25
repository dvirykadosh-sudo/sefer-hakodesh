"use client";

import { useEffect, useRef, useState } from "react";
import { SCENE_LIST } from "@/data/scenes-list";
import { shareOrDownload } from "@/lib/browser-tools";
import { saveBlob } from "@/lib/save-blob";
import { toast } from "@/lib/toast";

/** [מזהה, שם, כותרת, פתיחה, גוף, פרטים, חתימה, ציור] */
const KINDS: [string, string, string, string, string, string, string, string][] = [
  ["siyum", "סיום מסכת", "סיום מסכת", "בשבח והודיה לה׳ אנו שמחים להזמינכם", "לסעודת מצווה לרגל סיום מסכת ברכות", "יום חמישי, כ״א בטבת\nבשעה 20:00\nבית הכנסת", "נשמח לראותכם", "beit-midrash"],
  ["home", "חנוכת בית", "חנוכת הבית", "בשמחה ובהודיה", "אנו מזמינים אתכם לחנוכת ביתנו החדש ולקביעת המזוזה", "היום והשעה\nהכתובת", "המשפחה", "shabbat-window"],
  ["torah", "הכנסת ספר תורה", "הכנסת ספר תורה", "ברוב שמחה", "אנו מזמינים את הציבור לכתיבת האותיות האחרונות ולתהלוכה", "היום והשעה\nמקום הכתיבה\nמקום הסיום", "", "simchat-torah"],
  ["bar", "בר מצווה", "בר מצווה", "בשבח והודיה לה׳", "אנו שמחים להזמינכם לעליית בננו לתורה", "שבת פרשת\nבית הכנסת", "ההורים", "tallit"],
  ["shiur", "מודעת שיעור", "שיעור תורה", "הציבור מוזמן", "שיעור בפרשת השבוע", "בכל יום שלישי בשעה 20:30\nבית הכנסת", "מפי הרב", "desk"],
  ["times", "שלט זמני תפילה", "זמני התפילות", "בית הכנסת", "", "שחרית 6:30\nמנחה 16:15\nערבית 18:00\nשבת שחרית 8:00", "", "synagogue"],
  ["azkara", "הודעת אזכרה", "אזכרה", "לעילוי נשמת", "", "היום והשעה\nהמקום", "תנצב״ה", "olive"],
  ["dedication", "הקדשה לספר", "ספר זה מוקדש", "לעילוי נשמת", "", "", "תנצב״ה", "library"],
];
const SIZES: [string, number, number][] = [["דף A4", 1754, 2480], ["סטטוס", 1080, 1920], ["ריבוע", 1500, 1500]];
const LOOKS: [string, string, string, string, string][] = [["לילה", "#101a36", "#fbf3df", "#e4bd68", "#0b1228"], ["קלף", "#f1e4c4", "#2a1a0b", "#8a4a16", "#e4d09f"], ["לבן", "#ffffff", "#12203d", "#1f4b7a", "#e8eef5"]];
const FIELD = "mt-1 block w-full rounded-lg border border-line bg-surface px-3 text-lg";
interface Card { title: string; open: string; body: string; info: string; sign: string }

function wrap(x: CanvasRenderingContext2D, text: string, max: number) {
  return text.split("\n").flatMap((p) => { const out: string[] = []; let line = ""; for (const w of p.trim().split(/\s+/)) { const t = line ? `${line} ${w}` : w; if (line && x.measureText(t).width > max) { out.push(line); line = w; } else line = t; } return line ? [...out, line] : out; });
}
async function draw(c: HTMLCanvasElement, d: Card, scene: string, size: number, look: number) {
  const [, W, H] = SIZES[size], [, bg, ink, gold, edge] = LOOKS[look], im = new Image(); im.src = `/scenes/${scene}.webp`;
  await Promise.all([im.decode(), document.fonts.load('700 80px "Frank Ruhl Libre"', "א"), document.fonts.load('400 40px "Frank Ruhl Libre"', "א")]);
  c.width = W; c.height = H;
  const x = c.getContext("2d")!, u = W / 1754, art = H * (H > W ? 0.36 : 0.32), k = Math.max(W / im.width, art / im.height);
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  x.save(); x.beginPath(); x.rect(0, 0, W, art); x.clip(); x.drawImage(im, (W - im.width * k) / 2, (art - im.height * k) * 0.55, im.width * k, im.height * k); x.restore();
  const g = x.createLinearGradient(0, art * 0.55, 0, art); g.addColorStop(0, `${bg}00`); g.addColorStop(1, bg); x.fillStyle = g; x.fillRect(0, art * 0.55, W, art * 0.46);
  const m = 52 * u; x.strokeStyle = gold; x.lineWidth = 6 * u; x.strokeRect(m, m, W - 2 * m, H - 2 * m); x.lineWidth = 2 * u; x.strokeRect(m + 16 * u, m + 16 * u, W - 2 * m - 32 * u, H - 2 * m - 32 * u);
  x.direction = "rtl"; x.textAlign = "center"; x.textBaseline = "middle";
  x.fillStyle = edge; x.beginPath(); x.roundRect(W - m - 150 * u, m + 34 * u, 112 * u, 56 * u, 8 * u); x.fill(); x.fillStyle = ink; x.font = `400 ${38 * u}px "Frank Ruhl Libre", serif`; x.fillText("בס״ד", W - m - 94 * u, m + 63 * u);
  // כל שורה: [טקסט, גודל, משקל, צבע, רווח אחרי]
  const parts: [string, number, number, string, number][] = [[d.open, 58, 400, ink, 34], [d.title, 150, 700, gold, 44], [d.body, 74, 500, ink, 54], [d.info, 80, 700, ink, 50], [d.sign, 58, 400, gold, 0]];
  const room = H - art - m - 60 * u, max = W - 2 * m - 120 * u;
  let s = u * 1.25, rows: [string, number, number, string, number][] = [];
  for (; s > u * 0.3; s *= 0.95) {
    rows = parts.flatMap(([t, f, w, col, gap]) => { x.font = `${w} ${f * s}px "Frank Ruhl Libre", serif`; const l = wrap(x, t, max); return l.map((y, i): [string, number, number, string, number] => [y, f * s, w, col, i === l.length - 1 ? gap * s : 0]); });
    if (rows.reduce((n, r) => n + r[1] * 1.3 + r[4], 0) <= room) break;
  }
  let y = art + (room - rows.reduce((n, r) => n + r[1] * 1.3 + r[4], 0)) / 2 - 10 * u;
  for (const [t, f, w, col, gap] of rows) { x.font = `${w} ${f}px "Frank Ruhl Libre", serif`; x.fillStyle = col; x.fillText(t, W / 2, y + f * 0.65, max); y += f * 1.3 + gap; }
}

/** הזמנות ומודעות. הכול נוצר בדפדפן */
export default function Invite() {
  const ref = useRef<HTMLCanvasElement>(null), [kind, setKind] = useState(0), [size, setSize] = useState(0), [look, setLook] = useState(0), [scene, setScene] = useState(KINDS[0][7]), [err, setErr] = useState(false);
  const from = (i: number): Card => ({ title: KINDS[i][2], open: KINDS[i][3], body: KINDS[i][4], info: KINDS[i][5], sign: KINDS[i][6] });
  const [d, setD] = useState<Card>(from(0));
  useEffect(() => { let off = false; const t = setTimeout(() => { if (ref.current) draw(ref.current, d, scene, size, look).then(() => !off && setErr(false), () => !off && setErr(true)); }, 150); return () => { off = true; clearTimeout(t); }; }, [d, scene, size, look]);
  const save = (share: boolean) => ref.current?.toBlob((b) => { const n = `${KINDS[kind][0]}.jpg`; if (b && share) void shareOrDownload(b, n, d.title); else if (b) { saveBlob(b, n); toast("התמונה ירדה למכשיר"); } }, "image/jpeg", 0.93);
  const B = "press min-h-12 rounded-lg border border-line bg-surface px-4 text-lg hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-bg";
  const F = (k: keyof Card, label: string, rows = 1) => <label className="block text-lg">{label}<textarea rows={rows} maxLength={260} className={`${FIELD} py-2`} value={d[k]} onChange={(e) => setD({ ...d, [k]: e.target.value })} /></label>;
  return (
    <div className="mt-8" data-invite={KINDS[kind][0]}>
      <div role="group" aria-label="סוג" className="no-print flex flex-wrap gap-2">{KINDS.map(([id, t, , , , , , s], i) => <button key={id} type="button" className={B} aria-pressed={kind === i} onClick={() => { setKind(i); setD(from(i)); setScene(s); }}>{t}</button>)}</div>
      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="lg:sticky lg:top-24"><canvas ref={ref} role="img" aria-label={`תצוגה מקדימה: ${[d.open, d.title, d.body, d.info, d.sign].join(", ")}`} className="invite-canvas mx-auto max-h-[78vh] w-auto max-w-full rounded shadow-2xl" />{err && <p role="alert" className="mt-3">הציור לא נטען. בדקו את החיבור ובחרו שוב.</p>}
          <div className="no-print mt-5 grid grid-cols-3 gap-3"><button type="button" onClick={() => save(true)} className="press min-h-12 rounded-lg bg-accent text-lg font-semibold text-bg">שיתוף</button><button type="button" onClick={() => save(false)} className={B}>הורדה</button><button type="button" onClick={() => window.print()} className={B}>הדפסה</button></div></div>
        <div className="no-print space-y-5">
          {F("open", "שורת פתיחה")}{F("title", "כותרת")}{F("body", "הטקסט", 3)}{F("info", "פרטים, כל פרט בשורה", 4)}{F("sign", "חתימה")}
          <div role="group" aria-label="גודל" className="flex flex-wrap gap-2">{SIZES.map(([t], i) => <button key={t} type="button" className={B} aria-pressed={size === i} onClick={() => setSize(i)}>{t}</button>)}</div>
          <div role="group" aria-label="צבע" className="flex flex-wrap gap-2">{LOOKS.map(([t], i) => <button key={t} type="button" className={B} aria-pressed={look === i} onClick={() => setLook(i)}>{t}</button>)}</div>
          <details><summary className="min-h-11 cursor-pointer text-lg text-accent">החלפת הציור</summary><div role="group" aria-label="ציור" className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">{SCENE_LIST.flatMap(([, l]) => l).map(([id, t]) => <button key={id} type="button" aria-label={t} aria-pressed={scene === id} className="land-btn press" onClick={() => setScene(id)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/scenes/${id}-s.webp`} alt="" width={800} height={450} loading="lazy" /></button>)}</div></details>
          <p className="text-muted">כדאי לקרוא את הפרטים פעם נוספת לפני ששולחים.</p>
        </div>
      </div>
    </div>
  );
}
