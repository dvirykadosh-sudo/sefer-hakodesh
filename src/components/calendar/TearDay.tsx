"use client";

import { useEffect, useRef, useState } from "react";
import { motionOk } from "@/lib/motion";

/** דף יומן נתלש: המעבר ליום אחר תולש את הדף הקודם */
export default function TearDay({ he, month, civil, onMove }: { he: string; month: string; civil: string; onMove: (n: number) => void }) {
  const last = useRef({ he, month, civil }), [old, setOld] = useState<typeof last.current | null>(null);
  useEffect(() => { const p = last.current; if (p.civil === civil) return; last.current = { he, month, civil }; if (!motionOk()) return; setOld(p); const t = setTimeout(() => setOld(null), 800); return () => clearTimeout(t); }, [he, month, civil]);
  const face = (d: typeof last.current) => <><small>{d.month}</small><b>{d.he}</b><span>{d.civil}</span></>;
  return <div className="tear" data-tear><button type="button" className="btn btn-2" onClick={() => onMove(-1)}>אתמול</button><div className="tear-p"><i aria-hidden /><div className="tear-d">{face({ he, month, civil })}</div>{old && <div key={old.civil} className="tear-d tear-o" aria-hidden>{face(old)}</div>}</div><button type="button" className="btn btn-2" onClick={() => onMove(1)}>מחר</button></div>;
}
