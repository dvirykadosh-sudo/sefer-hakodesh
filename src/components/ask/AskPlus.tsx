"use client";

import { useEffect, useRef, useState } from "react";
import { addToSheet } from "@/lib/reader";
import { toast } from "@/lib/toast";

/** ידית לכל חלק בתשובה: גוררים למגש או לוחצים, והחלק נוסף לדף המקורות */
export function SheetHandle({ title }: { title: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [drag, setDrag] = useState(false);
  const add = () => {
    const c = ref.current?.closest<HTMLElement>("[data-ask-section]")?.cloneNode(true) as HTMLElement | undefined;
    c?.querySelectorAll("button, [data-ask-why], .no-print, nav, h2, [aria-hidden]").forEach((x) => x.remove());
    c?.querySelectorAll("p, li, dt, dd, div").forEach((x) => x.append(" "));
    addToSheet({ kind: "text", title, html: (c?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 1800) });
    toast("נוסף לדף המקורות", "📄");
  };
  const tray = useRef<HTMLDivElement>(null);
  const start = (e: React.PointerEvent) => {
    if (e.button) return;
    const x0 = e.clientX, y0 = e.clientY, el = ref.current!;
    let on = false;
    const over = (v: PointerEvent) => { const r = tray.current?.getBoundingClientRect(); return !!r && v.clientX > r.left && v.clientX < r.right && v.clientY > r.top; };
    const mv = (v: PointerEvent) => {
      if (!on && Math.hypot(v.clientX - x0, v.clientY - y0) < 8) return;
      if (!on) { on = true; setDrag(true); }
      el.style.translate = `${v.clientX - x0}px ${v.clientY - y0}px`;
      tray.current?.toggleAttribute("data-over", over(v));
    };
    const up = (v: PointerEvent) => {
      window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
      if (!on) return;
      const hit = v.type === "pointerup" && over(v);
      el.style.translate = "";
      setDrag(false);
      if (hit) add();
      const stop = (c: Event) => { c.preventDefault(); c.stopPropagation(); };
      window.addEventListener("click", stop, { capture: true });
      setTimeout(() => window.removeEventListener("click", stop, { capture: true }), 60);
    };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  };
  return (
    <>
      <button ref={ref} type="button" onPointerDown={start} onClick={add} className="sh-h no-print" data-sheet-handle title="לחיצה, או גרירה אל המגש שבתחתית המסך">לדף המקורות</button>
      {drag && <div ref={tray} className="sh-t no-print" data-sheet-tray>שחררו כאן: דף המקורות</div>}
    </>
  );
}

/** גל הקול בזמן ההקשבה, לפי העוצמה האמיתית של המיקרופון */
export function VoiceWave() {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let raf = 0, dead = false, stream: MediaStream | null = null, ac: AudioContext | null = null;
    navigator.mediaDevices?.getUserMedia({ audio: true }).then((s) => {
      if (dead) return s.getTracks().forEach((t) => t.stop());
      stream = s; ac = new AudioContext();
      const an = ac.createAnalyser(); an.fftSize = 256;
      ac.createMediaStreamSource(s).connect(an);
      const d = new Uint8Array(an.frequencyBinCount);
      const draw = () => {
        const c = cv.current; if (!c || dead) return;
        const x = c.getContext("2d")!; an.getByteFrequencyData(d); x.clearRect(0, 0, 320, 56);
        x.fillStyle = getComputedStyle(c).color;
        for (let i = 0; i < 40; i++) { const h = Math.max(3, (d[2 + Math.abs(i - 20) * 2] / 255) * 54); x.beginPath(); x.roundRect(i * 8 + 2, 28 - h / 2, 4, h, 2); x.fill(); }
        raf = requestAnimationFrame(draw);
      };
      draw();
    }).catch(() => undefined);
    return () => { dead = true; cancelAnimationFrame(raf); stream?.getTracks().forEach((t) => t.stop()); void ac?.close(); };
  }, []);
  return <canvas ref={cv} width={320} height={56} aria-hidden className="mx-auto mt-2 block text-accent" data-voice-wave />;
}
