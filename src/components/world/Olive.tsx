"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { OliveTree } from "@/lib/tree-layout";

export interface OliveInfo { href: string; ref: string; v: string }
/** אילן יוחסין כעץ זית: גוררים, מתקרבים, ולוחצים על עלה */
export default function Olive({ trees, info }: { trees: OliveTree[]; info: Record<string, OliveInfo> }) {
  const [k, setK] = useState(0), t = trees[k], [on, setOn] = useState<number | null>(null), box = useRef<HTMLDivElement>(null), [v, setV] = useState({ x: 0, y: 0, z: 1 }), pt = useRef(new Map<number, [number, number]>()), moved = useRef(0), [gen, setGen] = useState(0);
  const fit = () => { const r = box.current!.getBoundingClientRect(), z = Math.max(Math.min(r.width / t.w, r.height / t.h), r.width < 640 ? 0.62 : 0.5); setV({ z, x: (r.width - t.w * z) / 2, y: r.height - t.h * z }); };
  useEffect(() => { fit(); setOn(null); setGen((g) => g + 1); const p = new URLSearchParams(location.search).get("f"), i = trees.findIndex((x) => x.id === p); if (p && i > 0 && gen === 0) setK(i); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [k]);
  const zoom = (f: number, cx?: number, cy?: number) => setV((o) => { const r = box.current!.getBoundingClientRect(), x = cx ?? r.width / 2, y = cy ?? r.height / 2, z = Math.max(0.25, Math.min(3, o.z * f)), q = z / o.z; return { z, x: x - (x - o.x) * q, y: y - (y - o.y) * q }; });
  const l = on === null ? null : t.leaves[on], i = l?.ref && info[l.ref.join(".")];
  return (
    <section data-olive={t.id} className="mt-8" aria-label="אילן יוחסין כעץ זית">
      <div className="so-v">{trees.map((x, n) => <button key={x.id} type="button" aria-pressed={n === k} onClick={() => setK(n)}>{x.t}</button>)}</div>
      <div ref={box} className="ol" onPointerDown={(e) => { pt.current.set(e.pointerId, [e.clientX, e.clientY]); moved.current = 0; }} onPointerMove={(e) => { const a = pt.current.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; if (pt.current.size === 2) { const o = [...pt.current].find(([id]) => id !== e.pointerId)![1], r = box.current!.getBoundingClientRect(); zoom(Math.hypot(e.clientX - o[0], e.clientY - o[1]) / Math.max(1, Math.hypot(a[0] - o[0], a[1] - o[1])), (e.clientX + o[0]) / 2 - r.left, (e.clientY + o[1]) / 2 - r.top); } else setV((s) => ({ ...s, x: s.x + dx, y: s.y + dy })); moved.current += Math.abs(dx) + Math.abs(dy); if (moved.current > 6 && !e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId); pt.current.set(e.pointerId, [e.clientX, e.clientY]); }} onPointerUp={(e) => pt.current.delete(e.pointerId)} onPointerCancel={(e) => pt.current.delete(e.pointerId)}>
        <svg key={`${t.id}${gen > 0}`} width={t.w} height={t.h} viewBox={`0 0 ${t.w} ${t.h}`} style={{ transform: `translate(${v.x}px,${v.y}px) scale(${v.z})` }} role="group" aria-label={t.t}>
          <path d={`M-4000 ${t.h - 24}Q${t.w / 2} ${t.h - 70} ${t.w + 4000} ${t.h - 24}V${t.h + 3000}H-4000Z`} fill="#7d8f4c" />
          {t.twigs.map((b, n) => <path key={n} d={b.path} pathLength={1} className="ol-b" style={{ strokeWidth: b.w, animationDelay: `${b.d * 260}ms` }} />)}
          {t.twigs.filter((b) => b.d > 0).map((b, n) => { const p = b.path.match(/-?\d+/g)!.map(Number), x = (p[0] + p[6]) / 2, y = (p[1] + p[7]) / 2; return <g key={n} className="ol-s" style={{ animationDelay: `${b.d * 260 + 300}ms` }}>{[-1, 1].map((s) => <ellipse key={s} cx={x + s * 16} cy={y + s * 5} rx="15" ry="5.500" transform={`rotate(${s * 32} ${x + s * 16} ${y + s * 5})`} fill={n % 2 ? "#8ea35e" : "#73894a"} />)}{n % 3 === 0 && <circle cx={x + 6} cy={y + 14} r="6" fill="#3d3a2a" />}</g>; })}
          {t.leaves.map((p, n) => <g key={n} role="button" tabIndex={0} aria-pressed={on === n} aria-label={p.he} data-on={on === n || undefined} className="ol-l" style={{ animationDelay: `${p.d * 260 + 200}ms` }} onClick={() => { if (moved.current < 7) setOn(n); }} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOn(n); } }}><path d={`M${p.px - 56} ${p.py}Q${p.px} ${p.py - 38} ${p.px + 56} ${p.py}Q${p.px} ${p.py + 38} ${p.px - 56} ${p.py}Z`} /><text x={p.px} y={p.py + 7} textAnchor="middle" style={{ fontSize: p.he.length > 9 ? 15 : 20 }}>{p.he}</text></g>)}
        </svg>
        <div className="so-z"><button type="button" aria-label="להתקרב" onClick={() => zoom(1.3)}>+</button><button type="button" aria-label="להתרחק" onClick={() => zoom(0.77)}>−</button><button type="button" aria-label="להראות את כל העץ" onClick={fit}>□</button></div>
      </div>
      <div role="status" className="so-x">{l ? <><b>{l.he}.</b> {l.x}{l.x && "."} {i && <span className="font-serif">{i.v} <Link href={i.href}>{i.ref}</Link></span>}</> : "השורש למטה, וכל דור גבוה מקודמו. גוררים, מתקרבים ולוחצים על עלה."}</div>
    </section>
  );
}
