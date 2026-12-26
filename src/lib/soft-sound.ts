"use client";

let ctx: AudioContext | null = null;
const audio = () => { ctx ??= new AudioContext(); if (ctx.state === "suspended") void ctx.resume(); return ctx; };

/** סיום פרק: שלושה צלילים עולים כמו פריטה בנבל, שקט מאוד */
export function chapterChime(): void {
  try {
    const c = audio();
    [392, 493.88, 587.33, 783.99].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * 0.13;
      o.type = "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.055, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + 1.6);
    });
  } catch { /* אין תמיכה בשמע */ }
}

/** ארבעה גוונים של דף: דק, רגיל, עבה וקלף. בכל דפדוף מעט אחר, כמו בספר */
const PAPER = [{ len: 0.32, lo: 2600, hi: 5600, vol: 0.07 }, { len: 0.42, lo: 1900, hi: 4300, vol: 0.09 }, { len: 0.52, lo: 1300, hi: 3100, vol: 0.1 }, { len: 0.62, lo: 800, hi: 2200, vol: 0.12 }];
let last = -1;
export function pageTurn(kind?: number): void {
  try {
    const c = audio();
    let k = kind ?? Math.floor(Math.random() * PAPER.length);
    if (kind === undefined && k === last) k = (k + 1) % PAPER.length;
    last = k;
    const p = PAPER[k], len = p.len * (0.88 + Math.random() * 0.24), n = Math.floor(c.sampleRate * len), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    // רעש שמתחזק עם הקימור, ופצפוצים קטנים של סיבי הנייר
    let low = 0;
    for (let i = 0; i < n; i++) { const x = i / n, w = Math.random() * 2 - 1; low = low * 0.7 + w * 0.3; d[i] = (w * 0.6 + low) * Math.pow(Math.sin(Math.PI * Math.pow(x, 0.7)), 2) * (Math.random() < 0.004 ? 2.4 : 0.55 + 0.45 * Math.sin(x * 34 + k)); }
    // הנגיעה בשולחן בסוף
    const land = Math.floor(n * 0.86); for (let i = land; i < n; i++) d[i] += (Math.random() * 2 - 1) * 0.9 * Math.exp(-(i - land) / (c.sampleRate * 0.012));
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; f.type = "bandpass"; f.Q.value = 0.6;
    f.frequency.setValueAtTime(p.lo, c.currentTime); f.frequency.linearRampToValueAtTime(p.hi, c.currentTime + len * 0.7); f.frequency.linearRampToValueAtTime(p.lo * 0.7, c.currentTime + len);
    g.gain.value = p.vol; s.connect(f).connect(g).connect(c.destination); s.start();
  } catch { /* אין תמיכה בשמע */ }
}
