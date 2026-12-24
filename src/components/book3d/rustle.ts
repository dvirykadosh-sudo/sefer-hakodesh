"use client";

let ctx: AudioContext | null = null;
/** רשרוש דף עדין (רעש מסונן, בלי קבצים). מופעל רק כשצליל הלחיצה דלוק בהגדרות */
export function pageRustle(): void {
  try {
    ctx ??= new AudioContext();
    const n = Math.floor(ctx.sampleRate * 0.45);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin((Math.PI * i) / n), 2) * (0.5 + 0.5 * Math.random());
    const s = ctx.createBufferSource();
    s.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(1800, ctx.currentTime);
    f.frequency.linearRampToValueAtTime(4200, ctx.currentTime + 0.4);
    const g = ctx.createGain();
    g.gain.value = 0.09;
    s.connect(f).connect(g).connect(ctx.destination);
    s.start();
  } catch {
    /* אין תמיכה בשמע */
  }
}
