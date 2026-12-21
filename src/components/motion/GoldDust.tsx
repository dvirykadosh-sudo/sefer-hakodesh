"use client";

import { useEffect, useRef } from "react";
import { motionOk } from "@/lib/motion";

/** אבק זהב צף ברקע (canvas): ~40 גרגרים, נעצר כשהלשונית מוסתרת או מחוץ למסך, מגיב קלות לעכבר */
export default function GoldDust({ count = 40 }: { count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv || !motionOk()) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    let w = 0, h = 0, raf = 0, visible = true, mx = -1, my = -1;
    const gold = getComputedStyle(document.documentElement).getPropertyValue("--gold").trim() || "#E2B65C";
    const dots = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.8, s: 0.02 + Math.random() * 0.06, p: Math.random() * 6.28 }));
    const resize = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(tick); });
    io.observe(cv);
    const onMove = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
    window.addEventListener("pointermove", onMove, { passive: true });
    let t0 = performance.now();
    function tick(t: number) {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, (t - t0) / 1000); t0 = t;
      ctx!.clearRect(0, 0, w, h);
      ctx!.fillStyle = gold;
      for (const d of dots) {
        d.y -= d.s * dt; d.p += dt;
        if (d.y < -0.02) { d.y = 1.02; d.x = Math.random(); }
        let px = d.x * w + Math.sin(d.p) * 10, py = d.y * h;
        if (mx >= 0) { const dx = px - mx, dy = py - my, dist = Math.hypot(dx, dy); if (dist < 90) { px += (dx / dist) * (90 - dist) * 0.4; py += (dy / dist) * (90 - dist) * 0.4; } }
        ctx!.globalAlpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(d.p * 1.7));
        ctx!.beginPath(); ctx!.arc(px, py, d.r, 0, 6.28); ctx!.fill();
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    const onVis = () => { if (!document.hidden && visible && !raf) { t0 = performance.now(); raf = requestAnimationFrame(tick); } };
    document.addEventListener("visibilitychange", onVis);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener("pointermove", onMove); document.removeEventListener("visibilitychange", onVis); };
  }, [count]);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" data-gold-dust />;
}
