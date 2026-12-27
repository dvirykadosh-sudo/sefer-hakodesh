import { ATLAS } from "@/data/atlas-art";
import { GATE_ART } from "@/data/gate-art";
import { ART } from "@/data/kid-art";
import { MOTIF } from "@/data/tractate-motifs";
const row = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join("");
const col = (x: number) => row(12, (i) => `M${x} ${104 + i * 13}q9 -6 18 -13`) + `M${x} 92V252M${x + 18} 92V252M${x - 4} 92h26v-7h-26ZM${x - 4} 252h26v8h-26ZM${x - 7} 260h32v7h-32Z`;
const FRAME = `M6 6H194V274H6ZM10 10H190V270H10Z` + col(24) + col(158) + "M20 85Q20 24 100 24T180 85M32 85Q34 36 100 36T168 85" + row(19, (i) => { const a = Math.PI * (0.04 + i * 0.0511); return `M${(100 - 68 * Math.cos(a)).toFixed(1)} ${(85 - 49 * Math.sin(a)).toFixed(1)}L${(100 - 80 * Math.cos(a)).toFixed(1)} ${(85 - 61 * Math.sin(a)).toFixed(1)}`; }) + "M14 14q14 2 16 16M14 14q2 14 16 16M186 14q-14 2 -16 16M186 14q-2 14 -16 16" + row(30, (i) => `M${50 + i * 3.5} 262l4 -5`);
/** שער מסכת בסגנון תחריט: קווים בלבד, שני עמודים, קשת וחפץ מן המסכת */
export default function TractateGate({ he, seder }: { he: string; seder: string }) {
  const k = MOTIF[he], a = ART[k] ?? GATE_ART[k] ?? ATLAS[k] ?? ART.book, id = `h-${he.replace(/ /g, "-")}`;
  return <svg viewBox="0 0 200 280" className="tg" role="img" aria-label={`שער מסכת ${he}`}>
    <defs><pattern id={id} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><path d="M0 0V3" stroke="currentColor" strokeWidth=".5" /></pattern></defs>
    <rect x="46" y="40" width="108" height="214" fill={`url(#${id})`} opacity=".28" /><path d={FRAME} fill="none" stroke="currentColor" strokeWidth=".9" />
    <rect x="50" y="64" width="100" height="54" className="tg-p" /><rect x="50" y="224" width="100" height="26" className="tg-p" />
    <text x="100" y="80" textAnchor="middle" fontSize="11">מסכת</text><text x="100" y="107" textAnchor="middle" fontSize={he.length > 9 ? 18 : he.length > 6 ? 22 : 28} fontWeight="700">{he}</text>
    <circle cx="100" cy="171" r="46" className="tg-p" /><g transform="translate(66 137) scale(.68)" className="tg-a" dangerouslySetInnerHTML={{ __html: a }} />
    <text x="100" y="241" textAnchor="middle" fontSize="12">{seder}</text>
  </svg>;
}
