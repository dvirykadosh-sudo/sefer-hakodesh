"use client";

import { useRef } from "react";
import { motionOk } from "@/lib/motion";

/** הטיה תלת-ממדית לפי העכבר, עם ברק אור שעוקב — רק במכשיר עם עכבר ובלי "הפחתת תנועה" */
export default function Tilt3D({ children, max = 9, className = "" }: { children: React.ReactNode; max?: number; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const glare = useRef<HTMLSpanElement>(null);
  const ok = (e: React.PointerEvent) => e.pointerType === "mouse" && motionOk();
  const move = (e: React.PointerEvent) => {
    if (!ok(e) || !wrap.current || !inner.current) return;
    const r = wrap.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    inner.current.style.transform = `rotateY(${(x - 0.5) * max * 2}deg) rotateX(${(0.5 - y) * max * 2}deg) translateZ(14px)`;
    if (glare.current) {
      glare.current.style.opacity = "1";
      glare.current.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgb(255 244 210 / .38), transparent 55%)`;
    }
  };
  const leave = () => {
    if (inner.current) inner.current.style.transform = "";
    if (glare.current) glare.current.style.opacity = "0";
  };
  return (
    <div ref={wrap} onPointerMove={move} onPointerLeave={leave} className={`tilt3d ${className}`}>
      <div ref={inner} className="tilt3d-in">
        {children}
        <span ref={glare} className="tilt3d-glare" aria-hidden="true" />
      </div>
    </div>
  );
}
