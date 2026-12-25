/** ציור הירח לפי הגיל מהמולד. בארץ ישראל הסהר המתמלא מואר מימין */
export default function MoonDisc({ phase }: { phase: number }) {
  const k = Math.cos(phase * 2 * Math.PI), wax = phase < 0.5, rx = Math.abs(k) * 100;
  // הצד המואר: חצי עיגול, ואחריו קשת אליפסה עד קו הצל
  const lit = `M100 0 A100 100 0 0 ${wax ? 1 : 0} 100 200 A${rx} 100 0 0 ${(k > 0) === wax ? 0 : 1} 100 0 Z`, pct = Math.round(((1 - k) / 2) * 100);
  return (
    <svg viewBox="-24 -24 248 248" role="img" aria-label={`הירח מואר בערך ${pct} אחוזים, ${wax ? "ומתמלא" : "ומתמעט"}`} className="mx-auto w-full max-w-sm">
      <defs><radialGradient id="mn-l" cx="42%" cy="38%"><stop offset="0" stopColor="#fffdf2" /><stop offset=".7" stopColor="#efe6c8" /><stop offset="1" stopColor="#cdbf95" /></radialGradient><clipPath id="mn-c"><path d={lit} /></clipPath><radialGradient id="mn-g"><stop offset=".78" stopColor="#f3e7bd" stopOpacity=".35" /><stop offset="1" stopColor="#f3e7bd" stopOpacity="0" /></radialGradient></defs>
      <circle cx="100" cy="100" r="124" fill="url(#mn-g)" opacity={0.25 + pct / 130} /><circle cx="100" cy="100" r="100" fill="#1b2540" />
      <g clipPath="url(#mn-c)"><circle cx="100" cy="100" r="100" fill="url(#mn-l)" />{[[70, 62, 24], [112, 48, 17], [132, 88, 21], [82, 108, 14], [60, 140, 11], [118, 146, 19], [150, 124, 9], [96, 78, 9]].map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill="#b9ac84" opacity=".38" />)}</g>
    </svg>
  );
}
