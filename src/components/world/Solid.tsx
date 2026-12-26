"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

export interface Box { at: [number, number, number]; size: [number, number, number]; c: string; g?: string; round?: boolean; slope?: "z" }
export interface Part { t: string; at: [number, number, number]; x: string; href?: string; src?: string }
export interface View { t: string; look: [number, number, number]; yaw: number; pitch: number; dist: number; hide?: string[]; parts?: number[]; x: string }
/** רשת גבהים: h[שורה][עמודה] = [גובה, צבע] */
export interface Mesh { x0: number; z0: number; step: number; h: [number, string][][] }

type V3 = [number, number, number];
const rgb = (c: string): V3 => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) as V3;
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function geometry(boxes: Box[], mesh: Mesh | undefined, hide: string[]): Float32Array {
  const o: number[] = [], tri = (a: V3, b: V3, c: V3, k: V3) => { const n = unit(cross(sub(b, a), sub(c, a))); for (const p of [a, b, c]) o.push(...p, ...n, ...k); }, quad = (a: V3, b: V3, c: V3, d: V3, k: V3) => { tri(a, b, c, k); tri(a, c, d, k); };
  for (const b of boxes) {
    if (b.g && hide.includes(b.g)) continue;
    const [x, y, z] = b.at, [w, h, d] = b.size, X = x + w, Y = y + h, Z = z + d, k = rgb(b.c);
    if (b.round) { const N = 20, cx = x + w / 2, cz = z + d / 2, p = (i: number, yy: number): V3 => [cx + (w / 2) * Math.cos((i * 2 * Math.PI) / N), yy, cz + (d / 2) * Math.sin((i * 2 * Math.PI) / N)]; for (let i = 0; i < N; i++) { quad(p(i, y), p(i, Y), p(i + 1, Y), p(i + 1, y), k); tri([cx, Y, cz], p(i + 1, Y), p(i, Y), k); } continue; }
    if (b.slope) { quad([x, Y, z], [x, y, Z], [X, y, Z], [X, Y, z], k); tri([x, y, z], [x, y, Z], [x, Y, z], k); tri([X, y, z], [X, Y, z], [X, y, Z], k); continue; }
    quad([x, Y, z], [x, Y, Z], [X, Y, Z], [X, Y, z], k); quad([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z], k); quad([X, y, z], [x, y, z], [x, Y, z], [X, Y, z], k); quad([X, y, Z], [X, y, z], [X, Y, z], [X, Y, Z], k); quad([x, y, z], [x, y, Z], [x, Y, Z], [x, Y, z], k);
  }
  if (mesh) for (let r = 0; r < mesh.h.length - 1; r++) for (let c = 0; c < mesh.h[0].length - 1; c++) { const p = (i: number, j: number): V3 => [mesh.x0 + j * mesh.step, mesh.h[i][j][0], mesh.z0 + i * mesh.step]; quad(p(r, c), p(r + 1, c), p(r + 1, c + 1), p(r, c + 1), rgb(mesh.h[r][c][1])); }
  return new Float32Array(o);
}
const VS = "attribute vec3 p,n,c;uniform mat4 m;varying vec3 vn,vc,vp;void main(){vn=n;vc=c;vp=p;gl_Position=m*vec4(p,1.);}";
const FS = "precision mediump float;varying vec3 vn,vc,vp;uniform vec3 l;uniform vec3 e;float h(vec3 q){return fract(sin(dot(floor(q),vec3(12.9,78.2,37.7)))*43758.5);}void main(){vec3 n=normalize(vn);if(dot(n,e-vp)<0.)n=-n;float d=max(dot(n,l),0.);gl_FragColor=vec4(vc*(.5+.58*d)*(.965+.035*h(vp*2.)),1.);}";
function matrix(eye: V3, at: V3, asp: number, far: number): number[] {
  const f = unit(sub(at, eye)), s = unit(cross(f, [0, 1, 0])), u = cross(s, f), t = 1 / Math.tan(0.42), near = far / 4000, a = (far + near) / (near - far), b = (2 * far * near) / (near - far), sx = t / Math.max(asp, 0.9), sy = sx * asp;
  const v = [s[0], u[0], -f[0], s[1], u[1], -f[1], s[2], u[2], -f[2]], T = [-dot(s, eye), -dot(u, eye), dot(f, eye)];
  return [v[0] * sx, v[1] * sy, v[2] * a, -v[2], v[3] * sx, v[4] * sy, v[5] * a, -v[5], v[6] * sx, v[7] * sy, v[8] * a, -v[8], T[0] * sx, T[1] * sy, T[2] * a + b, -T[2]];
}
/** דגם שאפשר לסובב, להתקרב ולהיכנס לתוכו. מצויר בכרטיס המסך, בלי ספרייה חיצונית */
export default function Solid({ name, boxes, mesh, parts = [], views, sky = ["#9cc4dd", "#e9dfc6"], note }: { name: string; boxes: Box[]; mesh?: Mesh; parts?: Part[]; views: View[]; sky?: [string, string]; note?: string }) {
  const cv = useRef<HTMLCanvasElement>(null), lab = useRef<HTMLDivElement>(null), [vi, setVi] = useState(0), [part, setPart] = useState<number | null>(null), [bad, setBad] = useState(false);
  const v = views[vi], cam = useRef({ look: [...v.look] as V3, yaw: v.yaw, pitch: v.pitch, dist: v.dist }), to = useRef({ look: v.look, yaw: v.yaw, pitch: v.pitch, dist: v.dist }), wake = useRef<() => void>(() => {});
  const data = useMemo(() => geometry(boxes, mesh, v.hide ?? []), [boxes, mesh, v.hide]), shown = v.parts ?? parts.map((_, i) => i);
  const go = (i: number) => { setVi(i); setPart(null); const n = views[i]; to.current = { look: n.look, yaw: n.yaw, pitch: n.pitch, dist: n.dist }; wake.current(); };
  useEffect(() => {
    const c = cv.current!, gl = c.getContext("webgl", { antialias: true, alpha: true }); if (!gl) { setBad(true); return; }
    const pr = gl.createProgram()!; for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) { const sh = gl.createShader(t)!; gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(pr, sh); }
    gl.linkProgram(pr); gl.useProgram(pr); const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    ["p", "n", "c"].forEach((a, i) => { const k = gl.getAttribLocation(pr, a); gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 3, gl.FLOAT, false, 36, i * 12); });
    gl.enable(gl.DEPTH_TEST); const U = (n: string) => gl.getUniformLocation(pr, n), calm = document.documentElement.classList.contains("reduce-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const draw = () => {
      raf = 0; const a = cam.current, b = to.current, k = calm ? 1 : 0.11; let mv = 0; const near = (x: number, y: number) => { const d = (y - x) * k; mv += Math.abs(d); return x + d; };
      a.yaw = near(a.yaw, b.yaw); a.pitch = near(a.pitch, b.pitch); a.dist = near(a.dist, b.dist); a.look = a.look.map((q, i) => near(q, b.look[i])) as V3;
      const r = c.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
      const eye: V3 = [a.look[0] + a.dist * Math.cos(a.pitch) * Math.sin(a.yaw), a.look[1] + a.dist * Math.sin(a.pitch), a.look[2] + a.dist * Math.cos(a.pitch) * Math.cos(a.yaw)], m = matrix(eye, a.look, W / H, Math.max(a.dist * 6, 200));
      gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(U("m"), false, m); gl.uniform3fv(U("l"), unit([0.5, 0.85, 0.42])); gl.uniform3fv(U("e"), eye); gl.drawArrays(gl.TRIANGLES, 0, data.length / 9);
      const used: [number, number][] = [];
      lab.current?.querySelectorAll<HTMLElement>("[data-i]").forEach((el) => { const q = parts[Number(el.dataset.i)].at, w = m[3] * q[0] + m[7] * q[1] + m[11] * q[2] + m[15], x = (m[0] * q[0] + m[4] * q[1] + m[8] * q[2] + m[12]) / w, y = (m[1] * q[0] + m[5] * q[1] + m[9] * q[2] + m[13]) / w; const px = ((x + 1) / 2) * r.width; let py = ((1 - y) / 2) * r.height; for (let n = 0; n < 6; n++) { const hit = used.find(([ux, uy]) => Math.abs(ux - px) < 92 && Math.abs(uy - py) < 34); if (!hit) break; py = hit[1] - 35; } const ok = w > 0 && px > 30 && px < r.width - 30 && py > 24 && py < r.height; if (ok) used.push([px, py]); el.style.transform = `translate(${px}px,${py}px) translate(-50%,-100%)`; el.style.visibility = ok ? "visible" : "hidden"; });
      if (mv > 0.002) raf = requestAnimationFrame(draw);
    };
    wake.current = () => { if (!raf) raf = requestAnimationFrame(draw); }; draw(); const ro = new ResizeObserver(() => wake.current()); ro.observe(c);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); wake.current = () => {}; gl.deleteBuffer(buf); gl.deleteProgram(pr); };
  }, [data, parts]);
  const turn = (y: number, p: number, d = 1) => { const t = to.current; to.current = { ...t, yaw: t.yaw + y, pitch: Math.max(0.03, Math.min(1.5, t.pitch + p)), dist: Math.max(v.dist * 0.3, Math.min(views[0].dist * 1.6, t.dist * d)) }; wake.current(); };
  const drag = useRef<[number, number] | null>(null), P = part === null ? null : parts[part];
  return (
    <section className="so" aria-label={name} data-solid>
      <div className="so-s" style={{ background: `linear-gradient(${sky[0]}, ${sky[1]})` }}>
        {bad ? <p className="p-6 text-[#1d130a]">הדפדפן הזה אינו מציג תלת־ממד. ההסברים לכל חלק נמצאים למטה.</p> : <canvas ref={cv} tabIndex={0} role="img" aria-label={`${name}. גרירה או חיצים מסובבים`} onPointerDown={(e) => { drag.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={(e) => { if (!drag.current) return; turn(-(e.clientX - drag.current[0]) * 0.008, e.pointerType === "touch" ? 0 : (e.clientY - drag.current[1]) * 0.006); drag.current = [e.clientX, e.clientY]; }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} onKeyDown={(e) => { const k = ({ ArrowLeft: [0.2, 0], ArrowRight: [-0.2, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] } as Record<string, [number, number]>)[e.key]; if (k) { e.preventDefault(); turn(...k); } }} />}
        <div ref={lab} className="so-l">{!bad && shown.map((i) => <button key={parts[i].t} type="button" data-i={i} aria-pressed={part === i} onClick={() => setPart(part === i ? null : i)}>{parts[i].t}</button>)}</div>
        <div className="so-z"><button type="button" aria-label="להתקרב" onClick={() => turn(0, 0, 0.78)}>+</button><button type="button" aria-label="להתרחק" onClick={() => turn(0, 0, 1.28)}>−</button><button type="button" aria-label="מבט מלמעלה" onClick={() => turn(0, to.current.pitch > 1.2 ? -0.9 : 0.9)}>⌃</button></div>
      </div>
      {views.length > 1 && <div className="so-v" role="group" aria-label="מבטים">{views.map((x, i) => <button key={x.t} type="button" aria-pressed={vi === i} onClick={() => go(i)}>{x.t}</button>)}</div>}
      <div role="status" className="so-x">{P ? <><b>{P.t}.</b> {P.x} {P.href && <Link href={P.href}>{P.src ?? "למקור"}</Link>}</> : v.x}</div>
      {note && <p className="text-muted">{note}</p>}
    </section>
  );
}
