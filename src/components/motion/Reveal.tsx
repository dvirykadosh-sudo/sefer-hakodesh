"use client";

import { useEffect, useRef } from "react";
import { motionOk } from "@/lib/motion";

/** חושף את התוכן בגלילה (עולה ומתבהר); תוכן שכבר על המסך לא מהבהב. בלי JS / בלי תנועה — מוצג כרגיל */
export default function Reveal({ children, className = "", as: Tag = "div", delay = 0 }: { children: React.ReactNode; className?: string; as?: "div" | "section" | "li"; delay?: number }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !motionOk()) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    el.classList.add("rv-pre");
    el.style.setProperty("--rv-delay", `${delay}ms`);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      el.classList.add("rv-in");
    }, { rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [delay]);
  const T = Tag as React.ElementType;
  return <T ref={ref} className={className}>{children}</T>;
}
