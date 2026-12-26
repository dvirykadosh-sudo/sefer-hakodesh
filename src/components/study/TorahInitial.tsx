import { ART } from "@/data/kid-art";

/** אות פותחת מצוירת לכל חומש, עם מה שקורה בו */
const I: Record<string, [string, string, string, string[]]> = {
  Genesis: ["ב", "#132a5c", "#f3cf72", ["stars", "tree", "rainbow", "fish"]], Exodus: ["ו", "#6d1c22", "#f6d480", ["bush", "sea", "tablets", "matza"]], Leviticus: ["ו", "#24523f", "#f3cf72", ["altar", "breastplate", "bread", "flame"]], Numbers: ["ו", "#6a451a", "#fbe2a0", ["tent", "grapes", "trumpet", "flag"]], Deuteronomy: ["א", "#3b2b63", "#f3cf72", ["mountain", "mezuza", "scroll", "wheat"]],
};
export default function TorahInitial({ en }: { en: string }) {
  const x = I[en]; if (!x) return null;
  const [l, bg, gold, art] = x, at = [[14, 14], [146, 14], [14, 146], [146, 146]];
  return <div className="t-init" aria-hidden data-torah-initial dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 220 220"><rect width="220" height="220" rx="8" fill="${gold}"/><rect x="5" y="5" width="210" height="210" rx="6" fill="${bg}"/><rect x="11" y="11" width="198" height="198" rx="4" fill="none" stroke="${gold}" stroke-width="1.5"/><path d="M110 16v24M110 180v24M16 110h24M180 110h24" stroke="${gold}" stroke-width="2"/><circle cx="110" cy="110" r="66" fill="none" stroke="${gold}" stroke-width="1.5" stroke-dasharray="2 6"/>${art.map((a, i) => (ART[a] ? `<g transform="translate(${at[i][0]} ${at[i][1]}) scale(.6)">${ART[a]}</g>` : "")).join("")}<text x="110" y="155" text-anchor="middle" font-family="Frank Ruhl Libre, serif" font-weight="900" font-size="140" fill="${gold}" stroke="${bg}" stroke-width="9" paint-order="stroke">${l}</text></svg>` }} />;
}
