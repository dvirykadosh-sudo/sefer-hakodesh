// מסגרות פרחים בהשראת כתבי יד מאוירים. כל מסגרת היא אריח אחד שהדפדפן חוזר עליו (border-image)
const leaf = (x: number, y: number, a: number, f: string, s = 1) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 0Q5 -8 0 -16Q-5 -8 0 0Z" fill="${f}"/>`;
const bloom = (x: number, y: number, f: string, m: string, n = 5, r = 5) => Array.from({ length: n }, (_, i) => `<circle cx="${(x + r * Math.cos((i * 6.283) / n)).toFixed(1)}" cy="${(y + r * Math.sin((i * 6.283) / n)).toFixed(1)}" r="${r * 0.72}" fill="${f}"/>`).join("") + `<circle cx="${x}" cy="${y}" r="${r * 0.5}" fill="${m}"/>`;
const pome = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="7.5" fill="#b5382f"/><path d="M${x - 3} ${y - 7}l-1 -5l4 3l4 -3l-1 5Z" fill="#d9a441"/>`;
const ear = (x: number, y: number, a: number) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 10V-8" stroke="#a97f2b"/>${[0, 5, 10].map((q) => `<ellipse cx="-3" cy="${q - 8}" rx="2.2" ry="4" fill="#d9b04a" transform="rotate(-24 -3 ${q - 8})"/><ellipse cx="3" cy="${q - 8}" rx="2.2" ry="4" fill="#d9b04a" transform="rotate(24 3 ${q - 8})"/>`).join("")}<ellipse cy="-14" rx="2.2" ry="4.4" fill="#d9b04a"/></g>`;
interface Motif { c: string; e: string; line: string }
const M: Record<string, Motif> = {
  vine: { line: "#5d7f45", c: leaf(20, 20, -45, "#6f9a4d", 1.2) + leaf(20, 20, 45, "#6f9a4d", 0.9) + leaf(20, 20, 225, "#6f9a4d", 0.9) + [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${17 + (i % 3) * 5}" cy="${17 + Math.floor(i / 3) * 5}" r="3" fill="#7a5a86"/>`).join(""), e: leaf(8, 20, 30, "#6f9a4d", 0.8) + leaf(20, 20, 150, "#8fb56b", 0.8) + leaf(32, 20, 30, "#6f9a4d", 0.8) },
  pome: { line: "#7d5a2e", c: pome(20, 20) + leaf(12, 28, 225, "#5f8a50") + leaf(28, 12, 45, "#5f8a50"), e: pome(20, 20) + leaf(8, 20, 60, "#5f8a50", 0.7) + leaf(32, 20, -60, "#5f8a50", 0.7) },
  lily: { line: "#4f7a5a", c: bloom(20, 20, "#f4f0ff", "#e7b93f", 6, 7) + leaf(9, 31, 225, "#6f9a4d"), e: bloom(20, 20, "#d98fa4", "#f3cf62") + leaf(7, 20, 45, "#6f9a4d", 0.7) + leaf(33, 20, -45, "#6f9a4d", 0.7) },
  wheat: { line: "#a97f2b", c: ear(20, 22, -45) + `<circle cx="20" cy="26" r="3.4" fill="#c4513f"/>`, e: ear(14, 21, 90) + bloom(32, 20, "#5b8fb9", "#f3cf62", 5, 3.6) },
  gold: { line: "#b48a2f", c: `<path d="M20 5L25 15L35 20L25 25L20 35L15 25L5 20L15 15Z" fill="#33589c"/><circle cx="20" cy="20" r="4" fill="#d9a441"/>`, e: `<path d="M0 20Q10 6 20 20T40 20" fill="none" stroke="#33589c" stroke-width="3"/><path d="M0 20Q10 34 20 20T40 20" fill="none" stroke="#b5382f" stroke-width="3"/><circle cx="20" cy="20" r="2.6" fill="#d9a441"/>` },
};
const spin = (d: string, a: number) => `<g transform="rotate(${a} 20 20)">${d}</g>`, put = (d: string, x: number, y: number) => `<g transform="translate(${x} ${y})">${d}</g>`;
function tile({ c, e, line }: Motif): string {
  const l = `<path d="M3 3H117V117H3ZM37 37H83V83H37Z" fill="none" stroke="${line}" stroke-width="1.4"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><g stroke-linejoin="round" stroke-linecap="round">${l}${put(c, 0, 0)}${put(spin(c, 90), 80, 0)}${put(spin(c, 180), 80, 80)}${put(spin(c, 270), 0, 80)}${put(e, 40, 0)}${put(spin(e, 90), 80, 40)}${put(spin(e, 180), 40, 80)}${put(spin(e, 270), 0, 40)}</g></svg>`;
}
const NAMES: [string, string][] = [["vine", "גפן"], ["pome", "רימונים"], ["lily", "שושנים"], ["wheat", "שיבולים ותכלת"], ["gold", "קלוע זהב"]];
export const FRAMES = NAMES.map(([id, t]) => ({ id, t, src: `url("data:image/svg+xml,${encodeURIComponent(tile(M[id]))}")` }));
