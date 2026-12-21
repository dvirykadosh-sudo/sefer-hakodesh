"use client";

import { useEffect, useRef } from "react";
import { motionOk } from "@/lib/motion";

/** פרלקסה: האלמנט נע לאט יותר מהגלילה (speed שלילי = עולה ברקע) */
export default function Parallax({ children, speed = 0.12, className = "" }: { children: React.ReactNode; speed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !motionOk()) return;
    let raf = 0;
    const upd = () => { raf = 0; el.style.transform = `translate3d(0, ${Math.round(window.scrollY * speed)}px, 0)`; };
    const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [speed]);
  return <div ref={ref} className={`will-change-transform ${className}`}>{children}</div>;
}
