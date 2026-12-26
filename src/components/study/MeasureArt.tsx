import DATA from "@/data/measures.json";

const M = DATA as Record<string, { n: number; q: string }>;
/** קו מידה עם חצים וכיתוב */
function Dim({ x1, y1, x2, y2, t }: { x1: number; y1: number; x2: number; y2: number; t: string }) {
  const up = x1 === x2, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return <g className="ma-d"><path d={`M${x1} ${y1}L${x2} ${y2}`} /><path d={up ? `M${x1 - 5} ${y1}h10M${x1 - 5} ${y2}h10` : `M${x1} ${y1 - 5}v10M${x2} ${y1 - 5}v10`} /><text x={up ? x1 - 8 : mx} y={up ? my + 5 : y1 - 9} textAnchor={up ? "start" : "middle"}>{t}</text></g>;
}
const T = ({ x, y, t }: { x: number; y: number; t: string }) => <text x={x} y={y} textAnchor="middle">{t}</text>;
const R = ({ a, c = "ma-w" }: { a: [number, number, number, number]; c?: string }) => <rect x={a[0]} y={a[1]} width={a[2]} height={a[3]} className={c} />;

const ART: Record<string, { t: string; d: string; draw: React.ReactNode }> = {
  "Eruvin.2a": { t: "גובה הקורה במבוי", d: "הקורה מונחת על פתח המבוי. עד עשרים אמה היא כשרה. גבוה מזה, לפי תנא קמא, יש למעט.", draw: <><R a={[70, 50, 34, 190]} /><R a={[300, 50, 34, 190]} /><R a={[62, 36, 280, 16]} c="ma-g" /><path d="M20 240H380" /><Dim x1={196} y1={56} x2={196} y2={238} t="עד 20 אמה" /><T x={202} y={26} t="קורה" /></> },
  "Eruvin.11b": { t: "צורת הפתח", d: "קנה מכל צד וקנה על גביהם. המחלוקת: האם הקנים שבצדדים צריכים לגעת בקנה העליון.", draw: <><R a={[34, 80, 9, 160]} c="ma-g" /><R a={[154, 80, 9, 160]} c="ma-g" /><R a={[24, 48, 150, 9]} c="ma-g" /><path d="M20 240H180M220 240H380" /><R a={[234, 57, 9, 183]} c="ma-g" /><R a={[354, 57, 9, 183]} c="ma-g" /><R a={[224, 48, 150, 9]} c="ma-g" /><T x={99} y={28} t="רב נחמן: בלי מגע" /><T x={299} y={28} t="רב ששת: נוגעים" /></> },
  "Eruvin.51a": { t: "תחום שבת מרובע", d: "אלפיים אמה לכל רוח, והתחום נעשה מרובע. לכן בפינות אפשר ללכת רחוק יותר מאשר בעיגול.", draw: <><R a={[100, 30, 200, 200]} c="ma-g" /><circle cx="200" cy="130" r="100" className="ma-w" /><circle cx="200" cy="130" r="5" className="ma-f" /><Dim x1={200} y1={130} x2={299} y2={130} t="2,000 אמה" /><path d="M200 130L101 31" strokeDasharray="6 5" /><T x={345} y={48} t="הפינה" /><T x={345} y={68} t="נוספת" /></> },
  "Sukkah.2a": { t: "גובה הסוכה", d: "הסכך נמדד מן הקרקע. מעל עשרים אמה הסוכה פסולה לתנא קמא, ורבי יהודה מכשיר.", draw: <><path d="M100 60V240M300 60V240M20 240H380" strokeWidth="6" />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${84 + i * 30} 62l26 -18M${84 + i * 30} 44l26 18`} className="ma-l" />)}<Dim x1={200} y1={66} x2={200} y2={238} t="עד 20 אמה" /></> },
  "Sukkah.6b": { t: "כמה דפנות לסוכה", d: "מבט מלמעלה. לחכמים שתי דפנות שלמות ושלישית של טפח. לרבי שמעון שלוש שלמות ורביעית של טפח.", draw: <><path d="M40 70V210H170" strokeWidth="9" /><path d="M170 210v-22" strokeWidth="9" className="ma-s" /><path d="M230 70V210H360V70" strokeWidth="9" /><path d="M360 70h-22" strokeWidth="9" className="ma-s" /><T x={105} y={40} t="חכמים" /><T x={295} y={40} t="רבי שמעון" /><T x={140} y={180} t="טפח" /><T x={325} y={98} t="טפח" /></> },
  "Sukkah.29b": { t: "אורך הלולב", d: "לשון המשנה: שלושה טפחים, כדי לנענע בו. פרטי המדידה נדונים בגמרא בהמשך הפרק.", draw: <><path d="M200 236V40" strokeWidth="7" className="ma-l" />{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M200 ${220 - i * 22}q-16 -30 -8 -${60 - i * 3}M200 ${220 - i * 22}q16 -30 8 -${60 - i * 3}`} className="ma-l" />)}<Dim x1={140} y1={42} x2={140} y2={236} t="3 טפחים" />{[106, 171].map((y) => <path key={y} d={`M134 ${y}h12`} />)}</> },
  "Shabbat.6a": { t: "רשות היחיד", d: "חתך מן הצד: חריץ עמוק עשרה טפחים ורחב ארבעה, וגדר גבוהה עשרה ורחבה ארבעה.", draw: <><path d="M10 130H70V230H110V130H270V30H310V130H390" strokeWidth="4" /><Dim x1={150} y1={132} x2={150} y2={230} t="10 טפחים" /><Dim x1={70} y1={118} x2={110} y2={118} t="4" /><Dim x1={350} y1={30} x2={350} y2={128} t="10" /><Dim x1={270} y1={20} x2={310} y2={20} t="4" /><T x={90} y={252} t="חריץ" /><T x={290} y={160} t="גדר" /></> },
  "Bava_Batra.2a": { t: "עובי הכותל המשותף", d: "כל שותף נותן חצי מן העובי. הקו באמצע הוא הגבול בין החצרות.", draw: <>{([["גויל", 6], ["גזית", 5], ["כפיסין", 4], ["לבינין", 3]] as const).map(([t, n], i) => { const x = 350 - i * 100, w = n * 12; return <g key={t}><R a={[x - w / 2, 70, w, 150]} /><path d={`M${x} 60V230`} className="ma-s" strokeDasharray="7 5" /><T x={x} y={44} t={t} /><T x={x} y={252} t={`${n} טפחים`} /></g>; })}</> },
  "Bava_Kamma.50b": { t: "עומק הבור", d: "עשרה טפחים הם עומק שיש בו כדי להמית. בפחות מזה, אם מת הבעל חיים פטור, ואם הוזק חייב.", draw: <><path d="M10 50H70V230H150V50H250V150H330V50H390" strokeWidth="4" /><Dim x1={112} y1={52} x2={112} y2={228} t="10" /><Dim x1={292} y1={52} x2={292} y2={148} t="פחות" /><T x={110} y={252} t="חייב גם במיתה" /><T x={290} y={180} t="חייב רק בנזק" /></> },
  "Menachot.33a": { t: "מקום המזוזה", d: "לשמואל המצווה בתחילת השליש העליון. לרב הונא כל הפתח כשר, חוץ מטפח מן הקרקע וטפח מן הקורה.", draw: <><path d="M130 240V30H270V240M20 240H380" strokeWidth="7" /><R a={[262, 98, 16, 34]} c="ma-g" /><path d="M134 100H262M134 170H262" strokeDasharray="6 5" /><Dim x1={320} y1={34} x2={320} y2={99} t="שליש עליון" /><Dim x1={90} y1={48} x2={90} y2={226} t="רב הונא" /></> },
  "Bava_Batra.14a": { t: "הלוחות והספר בארון", d: "מבט מלמעלה, לפי רבי מאיר: אורך הארון חמישה עשר טפחים. שני הלוחות ממלאים שנים עשר, הכתלים טפח, ונשארו שניים לספר התורה.", draw: <><R a={[35, 52, 330, 198]} c="ma-g" /><R a={[46, 63, 308, 176]} c="ma-b" /><R a={[90, 85, 132, 132]} /><R a={[222, 85, 132, 132]} /><R a={[48, 85, 40, 132]} c="ma-l" /><T x={288} y={156} t="לוח, 6" /><T x={156} y={156} t="לוח, 6" /><T x={68} y={156} t="ספר" /><Dim x1={35} y1={36} x2={365} y2={36} t="15 טפחים" /></> },
};

export const hasMeasure = (urlRef: string) => urlRef in ART;
/** שרטוט לסוגיה של מידות. הציטוט נחתך מן הדף עצמו */
export default function MeasureArt({ urlRef, onGo }: { urlRef: string; onGo?: (n: number) => void }) {
  const a = ART[urlRef], m = M[urlRef];
  if (!a || !m) return null;
  return (
    <figure className="ma" data-measure={urlRef}>
      <svg viewBox="0 0 400 262" role="img" aria-label={`${a.t}. ${a.d}`}>{a.draw}</svg>
      <figcaption><b>{a.t}</b><q>{m.q}</q><span>{a.d}</span>{onGo && <button type="button" onClick={() => onGo(m.n)}>לקטע בדף</button>}</figcaption>
    </figure>
  );
}
