"use client";

// כלים בדפדפן: הדגשת תוצאות חיפוש (גם בטקסט מנוקד), הקראה קולית, ותמונת שיתוף לקטע.

import { stripHtml } from "./text-utils";
import { toHebrewNumeral } from "./refs";
import { sayText, srcIndex } from "./pronounce";
import { createLocalStore } from "./local-store";

// ---------------------------------------------------------------------------
// חיפוש בתוך הדף — סבלני לניקוד, טעמים, מקף ואותיות סופיות
// ---------------------------------------------------------------------------

const MARKS = /[֑-ׇ]/;
const FINALS: Record<string, string> = { ך: "כ", ם: "מ", ן: "נ", ף: "פ", ץ: "צ" };

export function normChar(c: string): string {
  if (MARKS.test(c)) return "";
  if (c === "־" || c === "-") return " ";
  return FINALS[c] ?? c.toLowerCase();
}

export function normalizeQuery(q: string): string {
  return [...q].map(normChar).join("").replace(/\s+/g, " ").trim();
}

/** האם השאילתה מופיעה בטקסט (HTML) — לאחר נרמול */
export function textIncludes(html: string, q: string): boolean {
  const nq = normalizeQuery(q);
  if (!nq) return false;
  return normalizeQuery(stripHtml(html)).includes(nq);
}

/**
 * מסמן את כל ההופעות של השאילתה בתוך root בעזרת CSS Custom Highlight API (בלי לשנות את ה-DOM).
 * מחזיר את מספר ההופעות. בדפדפנים ישנים — סופר בלבד.
 */
export function highlightMatches(root: HTMLElement | null, q: string, name = "search"): number {
  const reg = (globalThis as { CSS?: { highlights?: Map<string, unknown> } }).CSS?.highlights;
  reg?.delete(name);
  const nq = normalizeQuery(q);
  if (!root || nq.length < 2) return 0;
  const ranges: Range[] = [];
  // כל צמתי הטקסט ברצף אחד — כך גם מילה שחלקה באות גדולה מעוטרת (בְּ|רֵאשִׁית) נמצאת
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let norm = "";
  const map: { node: Node; i: number }[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const t = node.textContent ?? "";
    for (let i = 0; i < t.length; i++) {
      for (const ch of normChar(t[i])) {
        norm += ch;
        map.push({ node, i });
      }
    }
  }
  let from = 0;
  for (let at = norm.indexOf(nq, from); at !== -1; at = norm.indexOf(nq, from)) {
    const s0 = map[at];
    const e0 = map[at + nq.length - 1];
    const et = e0.node.textContent ?? "";
    // כולל את סימני הניקוד שאחרי האות האחרונה
    let end = e0.i + 1;
    while (end < et.length && MARKS.test(et[end])) end++;
    const r = new Range();
    r.setStart(s0.node, s0.i);
    r.setEnd(e0.node, end);
    ranges.push(r);
    from = at + nq.length;
  }
  const H = (globalThis as { Highlight?: new (...r: Range[]) => unknown }).Highlight;
  if (reg && H && ranges.length) reg.set(name, new H(...ranges));
  return ranges.length;
}

// ---------------------------------------------------------------------------
// הקראה קולית (Web Speech API)
// ---------------------------------------------------------------------------

export function ttsSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function hebrewVoice(name?: string): SpeechSynthesisVoice | null {
  if (!ttsSupported()) return null;
  const voices = speechSynthesis.getVoices();
  return (name ? voices.find((v) => v.name === name) : undefined) ?? voices.find((v) => /^he|^iw/i.test(v.lang)) ?? null;
}

/** הקולות העבריים שבמכשיר (לבחירה בהגדרות) */
export function hebrewVoices(): { name: string; lang: string }[] {
  if (!ttsSupported()) return [];
  return speechSynthesis
    .getVoices()
    .filter((v) => /^he|^iw/i.test(v.lang))
    .map((v) => ({ name: v.name, lang: v.lang }));
}

export interface SpeakOptions {
  /** שם קול מתוך hebrewVoices */
  voice?: string;
  /** הפסקה בין קטעים (מילישניות) */
  pauseMs?: number;
  /** חזרה על הרשימה בלולאה */
  loop?: boolean;
  /** המילה שנקראת עכשיו (לא כל קול מדווח) */
  onWord?: (id: number, text: string, charIndex: number) => void;
  /** נקרא רק כשההקראה הגיעה לסוף מעצמה (לא בעצירה) */
  onDone?: () => void;
}

/** הברה אשכנזית: ת בלי דגש נקראת ס. רק בטקסט מנוקד, כי בלי ניקוד אין לדעת */
export function ashkenazi(t: string): string {
  return /[\u05b0-\u05bb]/.test(t) ? t.replace(/ת(?![\u0591-\u05c7]*\u05bc)/g, "ס") : t;
}

/** מקריא רשימת קטעים ברצף; onSegment נקרא בתחילת כל קטע. מחזיר פונקציית עצירה. */
const ownSay = createLocalStore<Record<string, string>>("sefer:pronounce", {});
export interface SpeakItem { id: number; text: string; /** גובה הקול: שואל גבוה, משיב נמוך */ pitch?: number; /** הקטע השלם והמקום בו, כשמקריאים חלק ממנו */ full?: string; off?: number }
export function speakSequence(items: SpeakItem[], rate: number, onSegment: (id: number | null) => void, opts: SpeakOptions = {}): () => void {
  if (!ttsSupported()) return () => {};
  speechSynthesis.cancel();
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const voice = hebrewVoice(opts.voice);
  const next = (i: number) => {
    if (stopped) return;
    if (i >= items.length) {
      if (opts.loop && items.length) return next(0);
      onSegment(null);
      opts.onDone?.();
      return;
    }
    const it = items[i], full = it.full ?? it.text, off = it.off ?? 0, said = sayText(it.text, ownSay.get()), u = new SpeechSynthesisUtterance(said.text);
    if (it.pitch) u.pitch = it.pitch;
    u.lang = "he-IL";
    if (voice) u.voice = voice;
    u.rate = rate;
    // קול שאינו מדווח על מילים: מעריכים את המקום לפי אורך המילים, כדי שההדגשה תתקדם בכל מכשיר
    let guess: ReturnType<typeof setTimeout> | undefined;
    const estimate = () => {
      const words = [...items[i].text.matchAll(/\S+/g)], k = 72 / rate;
      let w = 0;
      const tick = () => {
        if (stopped || w >= words.length) return;
        opts.onWord?.(it.id, full, off + words[w].index);
        const len = words[w][0].replace(/[\u0591-\u05c7]/g, "").length;
        w++;
        guess = setTimeout(tick, (len + 1.6) * k);
      };
      tick();
    };
    u.onstart = () => { onSegment(items[i].id); if (opts.onWord) guess = setTimeout(estimate, 700); };
    u.onboundary = (e) => { clearTimeout(guess); if (!stopped && (!e.name || e.name === "word")) opts.onWord?.(it.id, full, off + srcIndex(said.at, e.charIndex)); };
    const after = () => {
      clearTimeout(guess);
      if (opts.pauseMs) timer = setTimeout(() => next(i + 1), opts.pauseMs);
      else next(i + 1);
    };
    u.onend = after;
    u.onerror = after;
    speechSynthesis.speak(u);
  };
  next(0);
  return () => {
    stopped = true;
    clearTimeout(timer);
    speechSynthesis.cancel();
    onSegment(null);
  };
}

// ---------------------------------------------------------------------------
// תמונת שיתוף
// ---------------------------------------------------------------------------

function wrapLines(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > width && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

const THEMES: Record<string, { bg: [string, string]; ink: string; accent: string }> = {
  day: { bg: ["#FAF8F5", "#F1E7D6"], ink: "#2b2118", accent: "#b5562b" },
  sepia: { bg: ["#F4ECD8", "#E6D5B0"], ink: "#3b2a14", accent: "#8a4b16" },
  night: { bg: ["#121212", "#24212b"], ink: "#efe8dc", accent: "#f0a35e" },
};

/** יוצר תמונת PNG (1080×1350) של קטע עם מראה המקום — מוכנה לוואטסאפ/אינסטגרם */
export type ShareDesign = "classic" | "poster" | "minimal";
export async function renderShareImage(opts: { html: string; heRef: string; subtitle?: string; theme?: string; banner?: string; dedication?: string; design?: ShareDesign; extra?: { title: string; text: string } }): Promise<Blob> {
  const design = opts.design ?? "classic";
  const W = 1080;
  const H = 1350;
  const t = THEMES[opts.theme ?? "day"] ?? THEMES.day;
  await Promise.all([document.fonts.load('48px "Frank Ruhl Libre"'), document.fonts.load('700 40px "Heebo"')]).catch(() => undefined);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, t.bg[0]);
  g.addColorStop(1, t.bg[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // מסגרת וקישוט — לפי העיצוב שנבחר
  ctx.strokeStyle = t.accent;
  ctx.fillStyle = t.accent;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 3;
  if (design === "classic") ctx.strokeRect(48, 48, W - 96, H - 96);
  else if (design === "poster") {
    ctx.strokeRect(40, 40, W - 80, H - 80);
    ctx.strokeRect(62, 62, W - 124, H - 124);
    ctx.globalAlpha = 0.9;
    ctx.fillRect(0, 0, W, 22);
    ctx.fillRect(0, H - 22, W, 22);
  } else {
    ctx.globalAlpha = 0.8;
    ctx.fillRect(W - 78, 110, 6, H - 220);
  }
  ctx.globalAlpha = 1;
  ctx.direction = "rtl";
  ctx.textAlign = design === "poster" ? "center" : "right";
  const tx = design === "poster" ? W / 2 : W - 110;

  // טקסט — מקטינים את הגופן עד שנכנס
  const text = stripHtml(opts.html);
  // כרטיס ברכה: כותרת גדולה מעל, הטקסט יורד למטה
  const top = opts.banner ? 130 : 0;
  const extraH = opts.extra ? 250 : 0;
  const room = H - 460 - top - (opts.dedication ? 70 : 0) - extraH;
  if (opts.banner) {
    ctx.fillStyle = t.accent;
    ctx.textAlign = "center";
    ctx.font = `900 76px "Frank Ruhl Libre", serif`;
    ctx.fillText(opts.banner, W / 2, 160);
    ctx.globalAlpha = 0.5;
    ctx.fillRect(W / 2 - 160, 190, 320, 3);
    ctx.globalAlpha = 1;
    ctx.textAlign = "right";
  }
  let size = 58;
  let lines: string[] = [];
  for (; size >= 26; size -= 2) {
    ctx.font = `${size}px "Frank Ruhl Libre", serif`;
    lines = wrapLines(ctx, text, W - 220);
    if (lines.length * size * 1.75 < room) break;
  }
  if (lines.length * size * 1.75 >= room) {
    const max = Math.floor(room / (size * 1.75));
    lines = lines.slice(0, max);
    lines[max - 1] += " …";
  }
  ctx.fillStyle = t.ink;
  let y = 230 + top;
  for (const l of lines) {
    ctx.fillText(l, tx, y);
    y += size * 1.75;
  }
  if (opts.extra) {
    // פירוש קצר מתחת לטקסט (למשל רש״י)
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = t.accent;
    ctx.font = `700 30px "Heebo", sans-serif`;
    ctx.fillText(opts.extra.title, tx, y + 20);
    ctx.fillStyle = t.ink;
    ctx.font = `30px "Frank Ruhl Libre", serif`;
    const xl = wrapLines(ctx, opts.extra.text, W - 220).slice(0, 4);
    if (xl.length === 4) xl[3] = xl[3].replace(/\s*\S*$/, "") + " …";
    xl.forEach((l, i) => ctx.fillText(l, tx, y + 62 + i * 46));
    ctx.globalAlpha = 1;
    y += 62 + xl.length * 46;
  }
  if (opts.dedication) {
    ctx.fillStyle = t.accent;
    ctx.textAlign = "center";
    ctx.font = `italic 400 34px "Frank Ruhl Libre", serif`;
    ctx.fillText(`🕯️ ${opts.dedication}`, W / 2, Math.min(y + 30, H - 210));
    ctx.textAlign = "right";
  }
  // מראה מקום
  ctx.fillStyle = t.accent;
  ctx.font = `700 46px "Heebo", sans-serif`;
  ctx.fillText(opts.heRef, tx, 150 + top);
  if (opts.subtitle) {
    ctx.font = `400 30px "Heebo", sans-serif`;
    ctx.globalAlpha = 0.75;
    ctx.fillText(opts.subtitle, tx, H - 150);
    ctx.globalAlpha = 1;
  }
  ctx.textAlign = "left";
  ctx.font = `700 30px "Heebo", sans-serif`;
  ctx.fillStyle = t.accent;
  ctx.fillText("ספר הקודש", 110, H - 100);
  ctx.font = `400 22px "Heebo", sans-serif`;
  ctx.fillStyle = t.ink;
  ctx.globalAlpha = 0.6;
  ctx.fillText("מקור הטקסט: Sefaria", 110, H - 66);
  ctx.globalAlpha = 1;
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("יצירת התמונה נכשלה"))), "image/png"));
}

/** משתף קובץ דרך מערכת ההפעלה (טלפון), ואם אין — מוריד אותו */
export async function shareOrDownload(blob: Blob, filename: string, title: string): Promise<"shared" | "downloaded"> {
  const file = new File([blob], filename, { type: blob.type });
  const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title });
      return "shared";
    } catch {
      // המשתמש ביטל — נופלים להורדה
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return "downloaded";
}

export function downloadText(content: string, filename: string, type = "text/markdown"): void {
  const url = URL.createObjectURL(new Blob([content], { type: `${type};charset=utf-8` }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// ---------------------------------------------------------------------------
// תעודת סיום
// ---------------------------------------------------------------------------

export interface CertificateInput {
  /** מה סיימו: "מסכת ברכות", "חמישה חומשי תורה" */
  title: string;
  name: string;
  /** תאריך הסיום */
  date: Date;
  /** שורה נוספת, למשל "125 עמודים ב-131 ימים" */
  detail?: string;
  design?: CertDesign;
  /** כריכת הספר, אם יש */
  cover?: string;
}

/** תאריך עברי ולועזי, למשל "כ״ו בכסלו תשפ״ז · 6 בדצמבר 2026" */
export function hebrewDate(d: Date): string {
  try {
    const parts = new Intl.DateTimeFormat("he-u-ca-hebrew", { day: "numeric", month: "long", year: "numeric" }).formatToParts(d);
    const day = Number(parts.find((p) => p.type === "day")?.value);
    const month = parts.find((p) => p.type === "month")?.value ?? "";
    const year = Number(parts.find((p) => p.type === "year")?.value);
    if (!day || !year || !month) return "";
    return `${toHebrewNumeral(day)} ב${month.replace(/^ב/, "")} ${toHebrewNumeral(year % 1000)}`;
  } catch {
    return "";
  }
}

export function formatDualDate(d: Date): string {
  const heb = hebrewDate(d);
  const greg = new Intl.DateTimeFormat("he", { day: "numeric", month: "long", year: "numeric" }).format(d);
  return heb ? `${heb} · ${greg}` : greg;
}

export type CertDesign = "parchment" | "gold" | "techelet" | "night" | "pomegranate";
export const CERT_DESIGN_LABELS: Record<CertDesign, string> = { parchment: "קלף", gold: "זהב על עור", techelet: "תכלת ולבן", night: "לילה וכוכבים", pomegranate: "ארגמן ורימונים" };
const CERT_DESIGNS: Record<CertDesign, { bg0: string; bg1: string; frame: string; soft: string; title: string; accent: string; text: string; name: string; work: string }> = {
  parchment: { bg0: "#FBF5E6", bg1: "#EAD9B0", frame: "#9C6B2F", soft: "#7a5a2c", title: "#6b3e12", accent: "#b5562b", text: "#4a3520", name: "#2b2118", work: "#8a3b12" },
  gold: { bg0: "#2a1f14", bg1: "#120d08", frame: "#E2B65C", soft: "#cdb27a", title: "#F0CE7A", accent: "#E2B65C", text: "#efe3c8", name: "#ffffff", work: "#F0CE7A" },
  techelet: { bg0: "#ffffff", bg1: "#e3eefb", frame: "#1f4e8c", soft: "#3a5f8f", title: "#16365f", accent: "#2f6fb8", text: "#1e2f45", name: "#0d1b2e", work: "#1f4e8c" },
  night: { bg0: "#24386f", bg1: "#080f2a", frame: "#cfd9f2", soft: "#a9b8de", title: "#f3e6b8", accent: "#f0d27a", text: "#dfe6f7", name: "#ffffff", work: "#f0d27a" },
  pomegranate: { bg0: "#fff6f1", bg1: "#f1cfc4", frame: "#8c2331", soft: "#8a4a4a", title: "#7a1626", accent: "#b23a3a", text: "#4a2222", name: "#2a0d10", work: "#8c2331" },
};

/** תעודת סיום מעוצבת (PNG 2000×1414, יחס A4 לרוחב) */
export async function renderCertificate(c: CertificateInput): Promise<Blob> {
  const P = CERT_DESIGNS[c.design ?? "parchment"];
  const W = 2000;
  const H = 1414;
  await Promise.all([document.fonts.load('700 120px "Frank Ruhl Libre"'), document.fonts.load('400 48px "IBM Plex Sans Hebrew"')]).catch(() => undefined);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  // רקע קלף
  const g = ctx.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, W * 0.7);
  g.addColorStop(0, P.bg0);
  g.addColorStop(1, P.bg1);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  if (c.design === "night") {
    for (let i = 0; i < 170; i++) {
      ctx.fillStyle = `rgba(255,246,214,${0.25 + ((i * 53) % 60) / 100})`;
      ctx.beginPath();
      ctx.arc((i * 769) % W, (i * 433 + i * i * 7) % H, 1 + (i % 4), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (c.design === "pomegranate") {
    for (let i = 0; i < 26; i++) {
      if (i % 13 > 4 && i % 13 < 8) continue;
      const top = i < 13;
      const px = 170 + (i % 13) * 138.5;
      const py = top ? 128 : H - 118;
      ctx.fillStyle = "#a92f3a";
      ctx.beginPath();
      ctx.arc(px, py, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(px - 9, py - 13);
      ctx.lineTo(px - 10, py - 28);
      ctx.lineTo(px, py - 20);
      ctx.lineTo(px + 10, py - 28);
      ctx.lineTo(px + 9, py - 13);
      ctx.fill();
    }
  }
  // מסגרות
  ctx.strokeStyle = P.frame;
  ctx.lineWidth = 10;
  ctx.strokeRect(60, 60, W - 120, H - 120);
  ctx.lineWidth = 3;
  ctx.strokeRect(90, 90, W - 180, H - 180);
  // פינות מעוטרות
  ctx.fillStyle = P.frame;
  for (const [x, y] of [
    [90, 90],
    [W - 90, 90],
    [90, H - 90],
    [W - 90, H - 90],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.direction = "rtl";
  ctx.textAlign = "center";
  const center = (text: string, y: number, font: string, color: string) => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(text, W / 2, y);
  };
  center("בס״ד", 170, '400 40px "IBM Plex Sans Hebrew", sans-serif', P.soft);
  ctx.textAlign = "right";
  ctx.textAlign = "center";
  center("תעודת סיום", 330, '700 130px "Frank Ruhl Libre", serif', P.title);
  center("✦  ✦  ✦", 400, '400 40px serif', P.accent);
  center("בשמחה ובהודיה מאשרים כי", 500, '400 52px "IBM Plex Sans Hebrew", sans-serif', P.text);
  center(c.name || "הלומד/ת", 640, '700 120px "Frank Ruhl Libre", serif', P.name);
  // קו תחת השם
  ctx.strokeStyle = P.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 420, 680);
  ctx.lineTo(W / 2 + 420, 680);
  ctx.stroke();
  center("סיים/ה את לימוד", 780, '400 52px "IBM Plex Sans Hebrew", sans-serif', P.text);
  // שם החיבור — מקטינים אם ארוך
  let size = 110;
  ctx.font = `700 ${size}px "Frank Ruhl Libre", serif`;
  while (ctx.measureText(c.title).width > W - 400 && size > 50) {
    size -= 6;
    ctx.font = `700 ${size}px "Frank Ruhl Libre", serif`;
  }
  center(c.title, 910, `700 ${size}px "Frank Ruhl Libre", serif`, P.work);
  if (c.detail) center(c.detail, 1000, '400 44px "IBM Plex Sans Hebrew", sans-serif', P.text);
  // כריכת הספר שסיימו משני צידי השם (לספרי התנ״ך)
  if (c.cover) {
    const img = new Image();
    img.src = c.cover;
    await img.decode().catch(() => undefined);
    if (img.naturalWidth) {
      const w = 300;
      const h = (w * img.naturalHeight) / img.naturalWidth;
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,.4)";
      ctx.shadowBlur = 40;
      ctx.shadowOffsetY = 16;
      ctx.drawImage(img, W - 150 - w, 170, w, h);
      ctx.restore();
    }
  }
  center(`הדרן עלך ${c.title} והדרך עלן`, 1100, 'italic 400 50px "Frank Ruhl Libre", serif', P.title);
  center(formatDualDate(c.date), 1200, '400 42px "Heebo", sans-serif', P.text);
  center("ספר הקודש", 1290, '700 36px "Heebo", sans-serif', P.frame);
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("יצירת התעודה נכשלה"))), "image/png"));
}

/** מקטין תמונה (רוחב מרבי, JPEG) ל-data URL — לשמירה בדפדפן בלי לנפח את האחסון */
export async function downscaleImage(file: File, maxW = 900, quality = 0.8): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("זה לא קובץ תמונה");
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error("לא הצלחנו לקרוא את התמונה"));
      i.src = url;
    });
    const scale = Math.min(1, maxW / img.naturalWidth);
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * scale);
    c.height = Math.round(img.naturalHeight * scale);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}
