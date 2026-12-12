// התפרצות קונפטי קטנה ללא ספריות חיצוניות
import { settingsStore } from "@/lib/reader";
const COLORS = ["#3b7dd8", "#2f9e6e", "#e08a1e", "#d4537e", "#ffd166", "#9fd3f5"];
const SHAPES = ["✦", "★", "●", "■", "♥", "✿"];

export function burstConfetti(x: number, y: number, count = 28): void {
  if (typeof document === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  // "מצב שקט" או אנימציות כבויות בהגדרות
  const s = settingsStore.get();
  if (!s.celebrate || !s.motion) return;
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = `position:fixed;left:${x}px;top:${y}px;pointer-events:none;z-index:9999`;
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const dist = 70 + Math.random() * 110;
    s.textContent = SHAPES[i % SHAPES.length];
    s.style.cssText = [
      "position:absolute",
      `color:${COLORS[i % COLORS.length]}`,
      `font-size:${10 + Math.random() * 12}px`,
      `--dx:${Math.cos(angle) * dist}px`,
      `--dy:${Math.sin(angle) * dist + 60}px`,
      `--rot:${Math.random() * 720 - 360}deg`,
      `animation:confetti-fall ${0.8 + Math.random() * 0.6}s cubic-bezier(.2,.7,.4,1) forwards`,
    ].join(";");
    layer.appendChild(s);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 1600);
}

export function burstFromElement(el: Element | null, count?: number): void {
  if (!el) return;
  const r = el.getBoundingClientRect();
  burstConfetti(r.left + r.width / 2, r.top + r.height / 2, count);
}
