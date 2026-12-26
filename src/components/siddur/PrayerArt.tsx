import { localChapter, plainText } from "@/lib/tanakh-local";

/** מזמור ס״ז בצורת מנורה: הכתובת למעלה, ושבעת פסוקי המזמור כשבעת הקנים. בכל קנה הפסוק יורד מן הנר אל הירך */
export function Menorah67() {
  const v = (localChapter("Psalms", 67) ?? []).map((h) => plainText(h).replace(/[\u0591-\u05af]/g, "")); if (v.length !== 8) return null;
  const W = 1000, C = W / 2, top = 90;
  // כל קנה יורד ישר ואז מתעקל אל הירך. הנקודות במרחקים שווים לאורך הקנה
  const pts = (k: number): [number, number][] => { if (k === 3) return [[C, top], [C, 700]]; const n = Math.abs(k - 3), r = n * 140, end = 250 + n * 135, h = n * 88 + 60, sx = Math.sign(3 - k), o: [number, number][] = [[C + sx * r, top]]; for (let t = 0; t <= 40; t++) { const q = (t / 40) * (Math.PI / 2); o.push([C + sx * r * Math.cos(q), end - h + h * Math.sin(q)]); } return o; };
  const walk = (l: [number, number][], n: number, stop: number) => { const d = l.slice(1).map((p, i) => Math.hypot(p[0] - l[i][0], p[1] - l[i][1])), all = d.reduce((x, y) => x + y, 0) * stop; return Array.from({ length: n }, (_, i) => { let q = n > 1 ? (i / (n - 1)) * all : 0, j = 0; while (j < d.length - 1 && q > d[j]) q -= d[j++]; const f = d[j] ? q / d[j] : 0; return [l[j][0] + (l[j + 1][0] - l[j][0]) * f, l[j][1] + (l[j + 1][1] - l[j][1]) * f] as const; }); };
  return (
    <details className="pa" data-menorah67><summary>המזמור בצורת מנורה</summary>
      <svg viewBox={`0 0 ${W} 780`} role="img" aria-label="מזמור ס״ז כתוב בצורת מנורה בת שבעה קנים" direction="rtl">
        <text x={C} y="34" textAnchor="middle" fontSize="27" fontWeight="700">{v[0]}</text>
        {v.slice(1).map((x, k) => { const w = x.split(/\s+/), l = pts(k), at = walk(l, w.length, k === 3 ? 1 : 1 - 95 / (Math.abs(k - 3) * 190 + 160)); return <g key={k}>
          <path d={`M${l[0][0]} 66c-9-10-3-18 0-26 3 8 9 16 0 26Z`} className="pa-f" />
          <path d={`M${l.map((q) => q.map(Math.round).join(" ")).join("L")}`} className="pa-l" opacity=".28" />
          {w.map((q, i) => <text key={i} x={at[i][0]} y={at[i][1] + 14} textAnchor="middle" fontSize="23">{q}</text>)}
        </g>; })}
        <path d={`M${C - 150} 762h300M${C - 90} 738h180`} className="pa-l" />
      </svg>
    </details>
  );
}
/** אחד־עשר סממני הקטורת לפי משקלם, מן הברייתא שבסידור */
const SPICES: [string, number][] = [["הצרי", 70], ["הציפורן", 70], ["החלבנה", 70], ["הלבונה", 70], ["מור", 16], ["קציעה", 16], ["שיבולת נרד", 16], ["כרכום", 16], ["קושט", 12], ["קילופה", 3], ["קינמון", 9]];
export function KetoretTable() {
  return <details className="pa" data-ketoret><summary>אחד־עשר הסממנים על לוח</summary><ol className="pa-k">{SPICES.map(([n, w], i) => <li key={n}><b>{"אבגדהוזחטי"[i] ?? "יא"}</b><span>{n}</span><i style={{ width: `${(w / 70) * 100}%` }} aria-hidden /><small>{w} מנה</small></li>)}</ol><p>יחד 368 מנים, כמניין ימות החמה ועוד שלושה.</p></details>;
}
const D = { wine: "M7 3h10v6a5 5 0 0 1-10 0ZM12 14v6M8 20h8M7 8h10", spice: "M12 21V9M12 13c-4 0-6-2-6-5 4 0 6 2 6 5ZM12 11c0-4 2-6 6-6 0 4-2 6-6 6ZM12 18c-3 0-5-1-5-4 3 0 5 1 5 4Z", fire: "M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-6 1-10Z", light: "M12 4v3M5 7l2 2M19 7l-2 2M4 14h3M17 14h3M8 20h8M9 14a3 3 0 1 1 6 0v3H9Z" };
export const HavdalahIcon = ({ k }: { k: keyof typeof D }) => <svg viewBox="0 0 24 24" className="pa-i" aria-hidden><path d={D[k]} /></svg>;
