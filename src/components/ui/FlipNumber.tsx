"use client";

import { useEffect, useRef, useState } from "react";
import { motionOk } from "@/lib/motion";
import { toHebrewNumeral } from "@/lib/refs";

const AB = "אבגדהוזחטיכלמנסעפצקרשת";
/** מספר באותיות גדולות, שמתחלפות עד שהן נעצרות */
export default function FlipNumber({ n, label }: { n: number; label: string }) {
  const end = toHebrewNumeral(n).replace(/[׳״]/g, ""), [t, setT] = useState(end), ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el || !motionOk()) return;
    let id = 0; const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); let k = 0; id = window.setInterval(() => { k++; setT([...end].map((c, i) => (k > 7 + i * 5 ? c : AB[(k * 5 + i * 7) % 22])).join("")); if (k > 7 + end.length * 5) clearInterval(id); }, 60); }, { threshold: 0.6 });
    io.observe(el); return () => { io.disconnect(); clearInterval(id); };
  }, [end]);
  return <span ref={ref} className="flip"><span className="sr-only">{n.toLocaleString("he-IL")} {label}</span><span aria-hidden className="flip-l">{[...t].map((c, i) => <i key={i}>{c}</i>)}</span><small aria-hidden>{n.toLocaleString("he-IL")} {label}</small></span>;
}
