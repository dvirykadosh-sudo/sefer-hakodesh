import type { Panel, Sky } from "@/data/comics";
import { ART } from "@/data/kid-art";
const SKY: Record<Sky, [string, string, string, string]> = { day: ["#bfe0ef", "#f6efd8", "#9dbb74", "#7f9f5b"], night: ["#1c2b52", "#4a5a8c", "#3b4a5f", "#2c3950"], dusk: ["#e59a6a", "#f6d9a5", "#b08a5a", "#8f6c44"], sea: ["#cfe6ee", "#eef3e6", "#5b8fb9", "#3f719b"], desert: ["#f3d9a4", "#fbf0d2", "#dcb878", "#c49a58"], room: ["#e9d6b4", "#f5e8cf", "#a9794a", "#8a5f38"], fire: ["#a63c22", "#f0a24b", "#5d3a2a", "#452a1e"] };
/** משבצת אחת: רקע, קרקע וחפצים. אין דמויות אדם */
export default function ComicPanel({ p, id }: { p: Panel; id: string }) {
  const [a, b, g, h] = SKY[p.s], room = p.s === "room";
  return <svg viewBox="0 0 300 200" className="k-art block w-full rounded-lg" style={{ height: "auto" }} role="img" aria-label={p.t}>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient><clipPath id={`${id}c`}><rect width="300" height="200" rx="8" /></clipPath></defs>
    <g clipPath={`url(#${id}c)`}><rect width="300" height="200" fill={`url(#${id})`} stroke="none" />
      {room ? <><rect y="150" width="300" height="60" fill={g} /><path d="M0 166H300M60 150V166M150 150V166M240 150V166M100 166V200M200 166V200" fill="none" stroke={h} /></> : p.s === "sea" ? <><path d="M0 128Q25 118 50 128T100 128 150 128 200 128 250 128 300 128V210H0Z" fill={g} /><path d="M0 160Q25 150 50 160T100 160 150 160 200 160 250 160 300 160V210H0Z" fill={h} /></> : <><path d="M0 142C60 112 110 134 170 128S260 118 300 136V210H0Z" fill={g} /><path d="M0 176C80 156 170 184 300 164V210H0Z" fill={h} /></>}
      <g dangerouslySetInnerHTML={{ __html: p.a.map(([k, x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">${ART[k] ?? ""}</g>`).join("") }} />
    </g></svg>;
}
