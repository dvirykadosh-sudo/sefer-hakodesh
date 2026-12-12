"use client";

import { useEffect, useRef, useState } from "react";

/** מספר שעולה מאפס לערכו כשהוא נכנס למסך (מכבד "הפחתת תנועה"; בשרת ובלי JS — הערך הסופי) */
export default function CountUp({ value, ms = 1200, className }: { value: number; ms?: number; className?: string }) {
  const [shown, setShown] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || value <= 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / ms);
        setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      setShown(0);
      raf = requestAnimationFrame(step);
    });
    io.observe(el);
    return () => (io.disconnect(), cancelAnimationFrame(raf));
  }, [value, ms]);
  return (
    <span ref={ref} className={className} data-countup={value}>
      <span aria-hidden>{shown.toLocaleString("he-IL")}</span>
      <span className="sr-only">{value.toLocaleString("he-IL")}</span>
    </span>
  );
}
