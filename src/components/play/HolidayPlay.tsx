"use client";
/* eslint-disable @next/next/no-img-element */

import { itemArt } from "@/data/item-art";
import Link from "next/link";
import { useEffect, useState } from "react";
import { hebrewDateParts } from "@/lib/lashon";

const H = "font-serif text-3xl font-bold";
const BTN = "press inline-flex min-h-12 items-center rounded-lg border border-line px-5 font-semibold hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-bg";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
const NIGHTS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שביעי", "שמיני"];

/** חנוכייה: הנרות מונחים מימין לשמאל, ומדליקים מהנר החדש (אורח חיים תרע״ו, ה) */
function Menorah() {
  const [n, setN] = useState(1), [lit, setLit] = useState(0);
  useEffect(() => { const p = hebrewDateParts(new Date()); const d = p && /^Kis/.test(p.monthEn) && p.day >= 24 ? p.day - 23 : 0; if (d > 0 && d < 9) setN(d); }, []);
  const x = (i: number) => 560 - i * 60, on = (i: number) => i < n && i >= n - lit;
  const pick = (k: number) => { setN(k); setLit(0); };
  return (
    <section className="no-print mt-12" aria-labelledby="hp-m" data-menorah={n}>
      <h2 id="hp-m" className={H}>מדליקים נר ועוד נר</h2>
      <p className="mt-2 text-lg leading-relaxed">בלילה הראשון מדליקים את הנר הימני ביותר. בכל לילה מוסיפים נר משמאלו, ומתחילים בנר החדש.</p>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="איזה לילה?">{NIGHTS.map((t, i) => <button key={t} type="button" aria-pressed={n === i + 1} className={BTN} onClick={() => pick(i + 1)}>{t}</button>)}</div>
      <div className="play-night mt-5">
        <svg viewBox="0 0 700 300" role="img" aria-label={`חנוכייה, לילה ${NIGHTS[n - 1]}: ${lit} מתוך ${n} נרות דולקים`}>
          <path d="M90 232h520l18 26H72Z" fill="#8a5a22" /><path d="M90 232h520v8H90Z" fill="#dba850" />
          {Array.from({ length: 8 }, (_, i) => <g key={i}>
            <path d={`M${x(i) - 13} 232v-46h26v46Z`} fill="#c8913c" /><ellipse cx={x(i)} cy={186} rx={17} ry={6} fill="#e7bd68" />
            {i < n && <path d={`M${x(i) - 11} 184l2-34h18l2 34Z`} fill="#f2d98a" opacity=".85" />}
            {on(i) && <g><circle cx={x(i)} cy={128} r={42} fill="url(#hp-g)" /><path className="flame" style={{ animationDelay: `-${i * 0.4}s` }} d={`M${x(i)} 102c13 20 13 33 0 46c-13-13-13-26 0-46Z`} fill="#ffd36e" /></g>}
          </g>)}
          <path d="M600 232v-96h26v96Z" fill="#c8913c" /><path d="M602 134l2-34h18l2 34Z" fill="#f2d98a" /><circle cx={613} cy={76} r={42} fill="url(#hp-g)" /><path className="flame" d="M613 50c13 20 13 33 0 46c-13-13-13-26 0-46Z" fill="#ffd36e" />
          <text x={613} y={282} textAnchor="middle" fill="#f3eddf" fontSize="20">שמש</text>
          <defs><radialGradient id="hp-g"><stop offset="0" stopColor="#ffcf6b" stopOpacity=".6" /><stop offset="1" stopColor="#ffcf6b" stopOpacity="0" /></radialGradient></defs>
        </svg>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4"><button type="button" className="press min-h-12 rounded-lg bg-accent px-6 font-semibold text-bg" onClick={() => setLit(lit >= n ? 0 : lit + 1)}>{lit >= n ? "מהתחלה" : lit ? "הנר הבא" : "מדליקים את הנר החדש"}</button><p role="status" className="text-lg">{lit >= n ? `${n === 1 ? "הנר דולק" : `כל ${n} הנרות דולקים`}. חג חנוכה שמח.` : ""}</p></div>
      <p className="mt-2 flex flex-wrap gap-x-8"><Link href="/siddur/hanukkah" className={LINK}>הברכות והנוסח בסידור</Link><Link href="/study/Shulchan_Arukh,_Orach_Chayim.676" className={LINK}>המקור: שולחן ערוך, סדר ההדלקה</Link></p>
    </section>
  );
}

type Spot = { t: string; x: string; c: string };
/** בחירת פריט שפותחת הסבר */
function Spots({ id, title, lead, items, round, children }: { id: string; title: string; lead: string; items: Spot[]; round?: boolean; children?: React.ReactNode }) {
  const [i, setI] = useState(0), c = items[i];
  return (
    <section className="mt-12" aria-labelledby={`hp-${id}`} data-spots={id}>
      <h2 id={`hp-${id}`} className={H}>{title}</h2><p className="mt-2 text-lg leading-relaxed">{lead}</p>
      <div className="mt-5 grid items-center gap-8 md:grid-cols-2">
        <div className={round ? "plate" : "tray"} role="group" aria-label={title}>
          {items.map((s, k) => { const a = (k / items.length) * 2 * Math.PI - Math.PI / 2; return <button key={s.t} type="button" aria-pressed={i === k} onClick={() => setI(k)} className="press" style={{ "--c": s.c, ...(round ? { left: `${(50 + 34 * Math.cos(a)).toFixed(2)}%`, top: `${(50 + 34 * Math.sin(a)).toFixed(2)}%` } : {}) } as React.CSSProperties}>{itemArt(s.t) ? <img src={itemArt(s.t)!} alt="" width={480} height={480} loading="lazy" /> : <i aria-hidden />}<span>{s.t}</span></button>; })}
        </div>
        <div aria-live="polite" className="rounded-2xl border border-line bg-surface p-6 sm:p-8">{itemArt(c.t) && <img src={itemArt(c.t)!} alt="" width={480} height={480} loading="lazy" className="item-art" />}<h3 className="font-serif text-3xl font-bold">{c.t}</h3><p className="mt-3 text-xl leading-relaxed">{c.x}</p></div>
      </div>{children}
    </section>
  );
}

const SEDER: Spot[] = [
  { t: "זרוע", x: "זכר לקורבן הפסח. מניחים אותה על הקערה, ואין אוכלים אותה בלילה הזה.", c: "#a8683a" },
  { t: "ביצה", x: "זכר לקורבן החגיגה, שהיה נאכל עם הפסח.", c: "#efe2c4" },
  { t: "מרור", x: "״על שום שמררו המצרים את חיי אבותינו במצרים״. רבים לוקחים חסה.", c: "#6fa04c" },
  { t: "חרוסת", x: "זכר לטיט שבו עבדו במצרים. מטבילים בה את המרור.", c: "#74452a" },
  { t: "כרפס", x: "ירק שמטבילים בתחילת הסדר, כדי שהילדים ישאלו: מה נשתנה?", c: "#8dbb60" },
  { t: "חזרת", x: "המרור שבו משתמשים לכורך, במנהג קהילות רבות.", c: "#557f3d" },
];
const SPECIES: Spot[] = [
  { t: "אתרוג", x: "״פרי עץ הדר״. יש בו טעם וריח, כנגד מי שיש בו תורה ומעשים טובים.", c: "#e8cb3f" },
  { t: "לולב", x: "״כפות תמרים״. יש בו טעם ואין בו ריח, כנגד מי שיש בו תורה ואין בו מעשים טובים.", c: "#5f9b48" },
  { t: "הדס", x: "״ענף עץ עבות״. לוקחים שלושה. יש בו ריח ואין בו טעם, כנגד מי שיש בו מעשים טובים ואין בו תורה.", c: "#356b3c" },
  { t: "ערבה", x: "״ערבי נחל״. לוקחים שתיים. אין בה טעם ואין בה ריח, ולכן נאגדים כולם יחד: ״והן מכפרין אלו על אלו״.", c: "#8fb873" },
];
const SIMANIM: Spot[] = [
  { t: "רוביא", x: "שירבו זכויותינו.", c: "#a48250" },
  { t: "כרתי", x: "שייכרתו שונאינו.", c: "#8dbb60" },
  { t: "סילקא", x: "שיסתלקו אויבינו.", c: "#3f7a45" },
  { t: "תמרים", x: "שייתמו שונאינו.", c: "#6b3a1e" },
  { t: "קרא", x: "שיקרע גזר דיננו, וייקראו לפניך זכויותינו.", c: "#d98b2f" },
  { t: "תפוח בדבש", x: "שתתחדש עלינו שנה מתוקה. המנהג מובא ברמ״א.", c: "#c8402f" },
  { t: "רימון", x: "שנרבה זכויות כרימון. גם מנהג זה מובא ברמ״א.", c: "#9c1f3a" },
];
const SEVEN: Spot[] = [["חיטה", "#d9b35a"], ["שעורה", "#c9a24a"], ["גפן", "#5d2a6b"], ["תאנה", "#6d3f63"], ["רימון", "#9c1f3a"], ["זית", "#6d7a34"], ["תמר", "#6b3a1e"]].map(([t, c], i) => ({ t, c, x: ["ממנה עושים לחם, וברכתו ״המוציא לחם מן הארץ״.", "ממנה הביאו את מנחת העומר, לפני קציר החיטה.", "הענבים והיין. על היין מברכים ״בורא פרי הגפן״.", "פרי העץ שבעליו אדם וחווה תפרו להם חגורות.", "רימוני תכלת, ארגמן ותולעת שני היו בשולי המעיל של הכהן הגדול.", "ממנו השמן למנורה: ״שמן זית זך כתית למאור״.", "הוא ה״דבש״ שבפסוק, כפי שפירשו חכמים: דבש תמרים."][i] }));

/** צורת הקולות. הכלל: אורך השברים והתרועה שווה, והתקיעה כאורכם */
const CALLS: [string, number[], string][] = [["תקיעה", [18], "קול אחד ישר וארוך."], ["שברים", [5.4, 5.4, 5.4], "שלושה קולות שבורים, כמו אנחה."], ["תרועה", Array(9).fill(1.4), "תשעה קולות קצרים, כמו בכי."]];
function Shofar() {
  const [on, setOn] = useState<number | null>(null);
  useEffect(() => { if (on === null) return; const t = setTimeout(() => setOn(null), 2400); return () => clearTimeout(t); }, [on]);
  return (
    <section className="mt-12" aria-labelledby="hp-sh" data-shofar><h2 id="hp-sh" className={H}>איך נראים קולות השופר</h2>
      <p className="mt-2 text-lg leading-relaxed">חכמים הסתפקו אם ״תרועה״ שבתורה היא אנחה, בכי או שניהם, ולכן תוקעים בכל הצורות.</p>
      <ul className="mt-4">{CALLS.map(([t, l, x], k) => <li key={t} className="border-b border-line py-4"><button type="button" onClick={() => setOn(k)} className="press grid w-full items-center gap-4 text-start sm:grid-cols-[7rem_1fr]"><b className="font-serif text-2xl">{t}</b><span className="shofar-line" aria-hidden data-on={on === k || undefined}>{l.map((w, j) => <i key={j} style={{ flexGrow: w, animationDelay: `${(j / l.length) * 2}s`, animationDuration: `${2 / l.length}s` }} />)}</span><span className="text-lg text-muted sm:col-start-2">{x}</span></button></li>)}</ul>
    </section>
  );
}

/** בדיקת מידות הסוכה, לפי טפח של 8 ס״מ */
function Sukkah() {
  const [w, setW] = useState("200"), [l, setL] = useState("200"), [h, setH] = useState("210"), [d, setD] = useState("3");
  const [a, b, c] = [w, l, h].map(Number), bad = [a, b, c].some((n) => !(n > 0));
  const out: [boolean, string][] = [
    [a >= 56 && b >= 56, "שטח: לפחות שבעה על שבעה טפחים, 56 על 56 ס״מ."],
    [c >= 80, "גובה: לפחות עשרה טפחים, 80 ס״מ."],
    [c <= 960, "גובה: לא יותר מעשרים אמה, 9.6 מטר."],
    [Number(d) >= 3, "דפנות: שלוש. לפי הדין די בשתיים ובשלישית קצרה, ויש בזה תנאים. עם פחות משלוש שלמות שואלים רב."],
  ];
  const f = "mt-1 block min-h-12 w-28 rounded-lg border border-line bg-surface px-3 text-lg";
  return (
    <section className="no-print mt-12" aria-labelledby="hp-su" data-sukkah><h2 id="hp-su" className={H}>האם המידות מתאימות?</h2>
      <div className="mt-4 flex flex-wrap gap-5 text-lg">{([["רוחב בס״מ", w, setW], ["אורך בס״מ", l, setL], ["גובה הסכך בס״מ", h, setH]] as const).map(([t, v, s]) => <label key={t}>{t}<input inputMode="numeric" value={v} onChange={(e) => s(e.target.value.replace(/[^\d.]/g, ""))} className={f} /></label>)}<label>דפנות שלמות<select value={d} onChange={(e) => setD(e.target.value)} className={f}>{["1", "2", "3", "4"].map((x) => <option key={x}>{x}</option>)}</select></label></div>
      <ul className="mt-5 text-lg" aria-live="polite">{bad ? <li>כתבו מספר בכל שדה.</li> : out.map(([ok, t]) => <li key={t} className="border-b border-line py-3"><b className={ok ? "text-[var(--c-mishnah)]" : "text-[var(--pos-b)]"}>{ok ? "מתאים" : "לבדוק"}</b> {t}</li>)}</ul>
      <p className="mt-3 leading-relaxed text-muted">החישוב לפי טפח של 8 ס״מ. הסכך צריך להיות גידולי קרקע תלושים שאינם מקבלים טומאה, וצילו מרובה מחמתו. במעשה שואלים רב. <Link href="/study/Shulchan_Arukh,_Orach_Chayim.633" className={LINK}>המקור: שולחן ערוך, הלכות סוכה</Link></p>
    </section>
  );
}

const src = (href: string, t: string) => <p className="no-print mt-3"><Link href={href} className={LINK}>{t}</Link></p>;
/** החלק החי בדף החג */
export default function HolidayPlay({ id }: { id: string }) {
  if (id === "chanukah") return <Menorah />;
  if (id === "pesach") return <Spots id="seder" title="קערת הסדר" lead="נוגעים בסימן ורואים למה הוא כאן. סידור הקערה שונה ממנהג למנהג." items={SEDER} round>{src("/study/Shulchan_Arukh,_Orach_Chayim.473", "המקור: שולחן ערוך, סדר הקערה")}</Spots>;
  if (id === "sukkot") return <><Spots id="species" title="ארבעת המינים" lead="המדרש משווה כל מין לסוג אחר של אדם, ואז אוגד את כולם יחד." items={SPECIES}>{src("/study/Vayikra_Rabbah.30", "המקור: ויקרא רבה, פרשה ל")}</Spots><Sukkah /></>;
  if (id === "rosh-hashana") return <><Spots id="simanim" title="הסימנים של ליל ראש השנה" lead="לכל מאכל יש שם שרומז לתפילה. הטעמים כאן לפי השולחן ערוך." items={SIMANIM}>{src("/study/Shulchan_Arukh,_Orach_Chayim.583", "המקור: שולחן ערוך, מה אוכלים בליל ראש השנה")}</Spots><Shofar /></>;
  if (id === "tu-bishvat") return <Spots id="seven" title="שבעת המינים" lead="״ארץ חיטה ושעורה וגפן ותאנה ורימון, ארץ זית שמן ודבש״." items={SEVEN}>{src("/study/Deuteronomy.8.8", "הפסוק בספר דברים")}</Spots>;
  return null;
}
