/** שרטוטים לגזירה, לקיפול ולהדבקה. כל המידות במילימטרים */
const CUT = { stroke: "#2a1c10", strokeWidth: 0.6, fill: "none" }, FOLD = { stroke: "#8a6a3a", strokeWidth: 0.35, strokeDasharray: "2 1.4", fill: "none" }, GLUE = { stroke: "#2a1c10", strokeWidth: 0.35, fill: "#efe6d2" };
const Svg = ({ w, h, label, children }: { w: number; h: number; label: string; children: React.ReactNode }) => <svg viewBox={`-1 -1 ${w + 2} ${h + 2}`} style={{ width: `${w + 2}mm`, maxWidth: "100%" }} role="img" aria-label={label} className="net">{children}</svg>;
const T = ({ x, y, s = 5, children, r = 0 }: { x: number; y: number; s?: number; children: React.ReactNode; r?: number }) => <text x={x} y={y} fontSize={s} textAnchor="middle" transform={r ? `rotate(${r} ${x} ${y})` : undefined}>{children}</text>;

export function DreidelNet() {
  const a = 38, L = ["נ", "ג", "ה", "פ"], t = 8, top = a + t, y = top + 2, tip = 24;
  return (
    <Svg w={a * 4 + t} h={y + a + tip + t} label="פריסה של סביבון">
      <rect x="0" y={y - a} width={a} height={a} fill="#f6e3ad" {...{ stroke: "#2a1c10", strokeWidth: 0.6 }} /><circle cx={a / 2} cy={y - a / 2} r="2.6" {...CUT} /><T x={a / 2} y={y - a / 2 + 9} s={3.6}>כאן נכנס המקל</T>
      <path d={`M0 ${y - a}l3 -${t - 1}h${a - 6}l3 ${t - 1}Z`} {...GLUE} />
      {L.map((ch, i) => <g key={ch} transform={`translate(${i * a} ${y})`}>
        <rect width={a} height={a} fill={["#cfe3ee", "#f3d3c2", "#dbe8c8", "#ead7ec"][i]} stroke="#2a1c10" strokeWidth="0.6" /><T x={a / 2} y={a / 2 + 9} s={27}>{ch}</T>
        <path d={`M0 ${a}L${a / 2} ${a + tip}L${a} ${a}Z`} fill={["#cfe3ee", "#f3d3c2", "#dbe8c8", "#ead7ec"][i]} stroke="#2a1c10" strokeWidth="0.6" />
        <path d={`M${a} ${a}L${a / 2} ${a + tip}l5 3L${a + 1} ${a + 6}Z`} {...GLUE} />
        <path d={`M0 0V${a}M0 ${a}H${a}`} {...FOLD} /></g>)}
      <path d={`M${a * 4} ${y}l${t} 3v${a - 6}l-${t} 3Z`} {...GLUE} />
    </Svg>
  );
}
const TEN = [["אנכי ה׳", "לא יהיה לך", "לא תשא", "זכור", "כבד"], ["לא תרצח", "לא תנאף", "לא תגנוב", "לא תענה", "לא תחמוד"]];
export function TabletsNet() {
  const w = 76, h = 118, foot = 26;
  return (
    <Svg w={w * 2} h={h + foot} label="לוחות הברית לקיפול">
      {[0, 1].map((i) => <g key={i} transform={`translate(${i ? 0 : w} 0)`}><path d={`M0 ${h}V${w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${h}Z`} fill="#e9e2d2" stroke="#2a1c10" strokeWidth="0.8" /><path d={`M4 ${h - 3}V${w / 2}a${w / 2 - 4} ${w / 2 - 4} 0 0 1 ${w - 8} 0V${h - 3}Z`} fill="none" stroke="#b39a6a" strokeWidth="0.5" />{TEN[i].map((x, k) => <T key={x} x={w / 2} y={40 + k * 17} s={10}>{x}</T>)}</g>)}
      <rect y={h} width={w * 2} height={foot} {...GLUE} /><T x={w} y={h + 11} s={4.4}>רגל: מקפלים אחורה, ואז את כל הדגם לשניים. הלוחות יעמדו לבד.</T>
      <path d={`M${w} ${h - 40}V${h + foot}M0 ${h}H${w * 2}`} {...FOLD} />
    </Svg>
  );
}
export function ScrollStrips({ lines, title }: { lines: string[]; title: string }) {
  return (
    <div className="net-scroll">{[0, 1].map((k) => <div key={k}><span>{k ? "להדביק לרצועה הראשונה" : "ללפף סביב קשית או עיפרון"}</span><div>{k === 0 && <b>{title}</b>}{k === 0 ? <p>{lines[0]}</p> : <><p>{lines[1]}</p><i /><i /></>}</div><span>{k ? "ללפף סביב קשית שנייה" : "להדביק מתחת לרצועה השנייה"}</span></div>)}</div>
  );
}
/** תיבה: אורך, רוחב וגובה */
export function BoxNet({ l, d, h, name, fill, side }: { l: number; d: number; h: number; name: string; fill: string; side?: React.ReactNode }) {
  const t = 6, st = { fill, stroke: "#2a1c10", strokeWidth: 0.6 }, W = l + 2 * h, x0 = h;
  return (
    <Svg w={W} h={2 * h + 2 * d + t} label={`פריסה: ${name}`}>
      <rect x={x0} y="0" width={l} height={h} {...st} /><rect x={x0} y={h} width={l} height={d} {...st} /><rect x={x0} y={h + d} width={l} height={h} {...st} /><rect x={x0} y={2 * h + d} width={l} height={d} {...st} />
      <rect x="0" y={h} width={h} height={d} {...st} /><rect x={x0 + l} y={h} width={h} height={d} {...st} />
      <path d={`M${x0} ${2 * h + 2 * d}l2 ${t}h${l - 4}l2 -${t}Z`} {...GLUE} />
      {[0, 1].map((k) => <g key={k} transform={k ? `translate(${x0 + l} 0)` : `translate(${x0 - t} 0)`}><path d={k ? `M0 0l${t} 1.5v${h - 3}l-${t} 1.5Z` : `M${t} 0l-${t} 1.5v${h - 3}l${t} 1.5Z`} {...GLUE} /><path d={k ? `M0 ${h + d}l${t} 1.5v${h - 3}l-${t} 1.5Z` : `M${t} ${h + d}l-${t} 1.5v${h - 3}l${t} 1.5Z`} {...GLUE} /></g>)}
      <path d={`M${x0} ${h}H${x0 + l}V${h + d}H${x0}ZM${x0} 0V${h}M${x0 + l} 0V${h}M${x0} ${h + d}V${2 * h + d}H${x0 + l}V${h + d}`} {...FOLD} />
      <g transform={`translate(${x0} ${h + d})`}>{side}</g><T x={x0 + l / 2} y={h + d / 2 + 1.5} s={Math.min(5, l / 7)}>{name}</T>
    </Svg>
  );
}
/** קרשי המשכן: שלושים אמה אורך, עשר רוחב ועשר גובה. חמישה מילימטרים לאמה */
export function MishkanWalls() {
  const L = 150, H = 50, W = 50, b = L / 20, wood = "#efcf74";
  const boards = (n: number, w: number, y: number, h: number, x = 0) => Array.from({ length: n }, (_, i) => <rect key={`${x}${y}${i}`} x={x + i * w} y={y} width={w} height={h} fill={wood} stroke="#a8792a" strokeWidth="0.35" />);
  const rods = (y: number) => [12, 25, 38].map((d) => <path key={d} d={`M0 ${y + d}H${L}`} stroke="#c08d2c" strokeWidth="1.3" />);
  const sockets = (n: number, w: number, y: number, x = 0) => Array.from({ length: n * 2 }, (_, i) => <rect key={i} x={x + (i * w) / 2 + 0.3} y={y} width={w / 2 - 0.6} height="4" fill="#d5d9dd" stroke="#6b737a" strokeWidth="0.25" />);
  return (
    <Svg w={L + W + 6} h={H * 2 + W + 2} label="קירות המשכן לגזירה">
      <g>{boards(20, b, 0, H)}{rods(0)}{sockets(20, b, H - 4)}</g>
      <rect y={H} width={L} height={W} fill="#f3ead6" stroke="#2a1c10" strokeWidth="0.6" /><T x={L * 0.34} y={H + W / 2} s={7}>קודש</T><T x={L * 0.83} y={H + W / 2} s={6}>קודש הקדשים</T><path d={`M${L * (2 / 3)} ${H}v${W}`} stroke="#7a2436" strokeWidth="0.8" strokeDasharray="3 2" /><T x={L * (2 / 3) - 3} y={H + W / 2} s={4} r={-90}>כאן תלויה הפרוכת</T>
      <g>{boards(20, b, H + W, H)}{rods(H + W)}{sockets(20, b, H + W)}</g>
      <g transform={`translate(${L} ${H})`}>{Array.from({ length: 8 }, (_, i) => <rect key={i} y={(i * W) / 8} width={H} height={W / 8} fill={wood} stroke="#a8792a" strokeWidth="0.35" />)}<path d={`M0 0l3 -5h${H - 6}l3 5ZM0 ${W}l3 5h${H - 6}l3 -5Z`} {...GLUE} /></g>
      <path d={`M0 0H${L}V${H - 0}M${L} ${H + W}V${H * 2 + W}H0V0`} {...CUT} /><path d={`M0 ${H}H${L}V${H + W}H0`} {...FOLD} />
    </Svg>
  );
}
export function MishkanCloth() {
  const C = ["#2f5f8f", "#6a2f6b", "#a4303a", "#efe9dc"];
  return (
    <Svg w={160} h={96} label="היריעות, הפרוכת והמסך">
      {Array.from({ length: 10 }, (_, i) => <g key={i}><rect x={i * 16} y="0" width="16" height="44" fill={C[i % 3]} fillOpacity=".82" stroke="#2a1c10" strokeWidth="0.4" /><path d={`M${i * 16 + 3} 2v40M${i * 16 + 13} 2v40`} stroke={C[3]} strokeWidth=".7" strokeDasharray="1.5 1.5" /></g>)}
      <path d="M80 0v44" stroke="#e8c14c" strokeWidth="1.6" strokeDasharray="1.2 1" />
      <T x={80} y={49.5} s={4}>עשר יריעות התכלת. מניחים על הקירות כגג (הדגם מקוצר בצדדים)</T>
      <g transform="translate(8 52)"><rect width="50" height="42" fill="#5b3b7c" stroke="#2a1c10" strokeWidth=".6" />{[8, 17, 26, 35].map((y, i) => <path key={y} d={`M2 ${y}q6 -5 11.5 0t11.5 0 11.5 0 11.5 0`} fill="none" stroke={C[(i + 1) % 4]} strokeWidth="1.6" />)}<T x={25} y={24} s={5}><tspan fill="#fff">פרוכת</tspan></T></g>
      <g transform="translate(98 52)"><rect width="50" height="42" fill="#2f5f8f" stroke="#2a1c10" strokeWidth=".6" />{[10, 20, 30, 40].map((x, i) => <path key={x} d={`M${x} 2v38`} stroke={C[(i + 2) % 4]} strokeWidth="2" />)}<T x={25} y={24} s={5}><tspan fill="#fff">מסך הפתח</tspan></T></g>
    </Svg>
  );
}
/** כלי שעומד לבד: מקפלים את הרגל לאחור */
export function StandUp({ name, w = 44, h = 50, children }: { name: string; w?: number; h?: number; children: React.ReactNode }) {
  return <Svg w={w} h={h + 14} label={`${name}, דגם עומד`}><rect width={w} height={h} fill="#fffdf6" stroke="#2a1c10" strokeWidth=".6" /><svg x={(w - 40) / 2} y="3" width="40" height="40" viewBox="0 0 100 100" className="k-art">{children}</svg><T x={w / 2} y={h - 2.5} s={4.4}>{name}</T><rect y={h} width={w} height="14" {...GLUE} /><path d={`M0 ${h}h${w}`} {...FOLD} /></Svg>;
}
