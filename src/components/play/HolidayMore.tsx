import Link from "next/link";
import { ART } from "@/data/kid-art";
import { itemArt } from "@/data/item-art";
import { localBook, plainText } from "@/lib/tanakh-local";
import { hebNumeral } from "@/lib/story-labels";
import { BuildSukkah, Climb, Cups, Descent, KinotNight } from "./HolidayLive";

const H = "font-serif text-3xl font-bold";
const strip = (t: string) => t.replace(/[\u0591-\u05af\u05bd]/g, "").replace(/\s*[׀׃]\s*/g, " ").replace(/\{[פס]\}/g, "").trim();
const v = (b: string, c: number, n: number) => strip(plainText(localBook(b)?.[c - 1]?.[n - 1] ?? ""));
const Pic = ({ a }: { a: string }) => <svg viewBox="0 0 100 100" className="k-art" aria-hidden dangerouslySetInnerHTML={{ __html: ART[a] }} />;
/** מגילת אסתר: פסוק מכל פרק, כפי שהוא כתוב, וציור בשוליים */
const ESTHER: [number, number, string, string][] = [[1, 3, "cup", "המשתה"], [2, 17, "crown", "אסתר מלכה"], [3, 7, "scales", "הפור"], [4, 16, "people", "לך כנוס"], [5, 2, "crown", "אסתר לפני המלך"], [6, 11, "donkey", "מרדכי על הסוס"], [7, 3, "heart", "תינתן לי נפשי"], [8, 16, "sun", "אורה ושמחה"], [9, 22, "gift", "מתנות ומשלוח מנות"], [10, 3, "star", "דורש טוב לעמו"]];
const PURIM: [string, string, string, string][] = [["מקרא מגילה", "קוראים בלילה וביום", "megillah", "#e08b45"], ["משלוח מנות", "שתי מנות לאדם אחד", "fruitbasket", "#6f9a4d"], ["מתנות לאביונים", "שתי מתנות לשני עניים", "gift", "#5b8fb9"], ["סעודת פורים", "ביום הפורים עצמו", "cup", "#b46a9b"]];
const SEVEN: [string, string, number, number][] = [["חיטה", "Psalms", 147, 14], ["שעורה", "Ruth", 1, 22], ["גפן", "Psalms", 128, 3], ["תאנה", "I Kings", 5, 5], ["רימון", "Song of Songs", 4, 3], ["זית", "Psalms", 52, 10], ["תמר", "Psalms", 92, 13]];
const HE: Record<string, string> = { Psalms: "תהילים", Ruth: "רות", "I Kings": "מלכים א׳", "Song of Songs": "שיר השירים" };
const TEN: [number, number][] = [[20, 2], [20, 3], [20, 7], [20, 8], [20, 12], [20, 13], [20, 13], [20, 13], [20, 13], [20, 14]], TEN_T = ["אנוכי", "לא יהיה לך", "לא תישא", "זכור את יום השבת", "כבד את אביך ואת אמך", "לא תרצח", "לא תנאף", "לא תגנוב", "לא תענה", "לא תחמוד"];

function Species() {
  const L = "text-lg leading-relaxed";
  return <section className="mt-12" aria-labelledby="hm-s"><h2 id="hm-s" className={H}>ארבעת המינים מקרוב</h2><div className="hm-sp">
    <figure><svg viewBox="0 0 200 260" role="img" aria-label="אתרוג וחלקיו"><path d="M100 40c34 18 58 58 52 110-5 44-30 72-52 72s-47-28-52-72c-6-52 18-92 52-110Z" fill="#e8cb3f" stroke="#8a7016" strokeWidth="3" /><path d="M96 42l-2-20h12l-2 20Z" fill="#a9803a" stroke="#6a4c18" /><path d="M94 222h12v18H94Z" fill="#7c8f3a" stroke="#4c5a1e" /><path d="M80 80c-12 20-16 50-12 84M122 80c10 22 14 48 10 84" stroke="#c9a92c" strokeWidth="4" fill="none" /></svg><figcaption className={L}><b>אתרוג.</b> למעלה הפיטם ועליו השושנה, למטה העוקץ. החלק המשופע שליד הפיטם נקרא חוטם, ובו מדקדקים יותר בכתמים.</figcaption></figure>
    <figure><svg viewBox="0 0 200 260" role="img" aria-label="לולב וחלקיו"><path d="M100 14c10 60 14 150 12 232H88c-2-82 2-172 12-232Z" fill="#6fa04a" stroke="#3c5f22" strokeWidth="3" /><path d="M100 14v232" stroke="#3c5f22" strokeWidth="2" /><path d="M90 110 72 40M91 150 62 80M92 190 58 120M110 110l18-70M109 150l29-70M108 190l34-70" stroke="#5a8a38" strokeWidth="6" strokeLinecap="round" /></svg><figcaption className={L}><b>לולב.</b> השדרה היא הגב, ובראשה העלה האמצעי הכפול, התיומת. הלולב צריך להיות סגור וישר, ואורך השדרה ארבעה טפחים.</figcaption></figure>
    <figure><svg viewBox="0 0 200 260" role="img" aria-label="הדס וחלקיו"><path d="M100 20v226" stroke="#6a4c28" strokeWidth="6" />{Array.from({ length: 8 }, (_, i) => <g key={i} fill="#3f7a45" stroke="#234a28" strokeWidth="1.5"><ellipse cx="78" cy={44 + i * 26} rx="22" ry="8" transform={`rotate(28 78 ${44 + i * 26})`} /><ellipse cx="122" cy={44 + i * 26} rx="22" ry="8" transform={`rotate(-28 122 ${44 + i * 26})`} /><ellipse cx="100" cy={40 + i * 26} rx="7" ry="15" /></g>)}</svg><figcaption className={L}><b>הדס.</b> שלושה בדים. בכל קומה שלושה עלים יוצאים מאותו גובה, וזה ההדס המשולש.</figcaption></figure>
    <figure><svg viewBox="0 0 200 260" role="img" aria-label="ערבה וחלקיה"><path d="M100 18c4 80 2 150 0 228" stroke="#9a4a35" strokeWidth="6" fill="none" />{Array.from({ length: 7 }, (_, i) => <path key={i} d={i % 2 ? `M100 ${50 + i * 28}q34-8 56 16q-36 6-56-16Z` : `M100 ${50 + i * 28}q-34-8-56 16q36 6 56-16Z`} fill="#86ad5c" stroke="#4c6d2c" strokeWidth="1.5" />)}</svg><figcaption className={L}><b>ערבה.</b> שני בדים. קנה אדמדם, עלים מוארכים, ושפת העלה חלקה.</figcaption></figure>
  </div><p className="mt-3 text-muted">לפני קנייה מראים לרב או למבין. <Link href="/study/Mishnah_Sukkah.3" className="text-accent underline underline-offset-4">המקור: משנה סוכה, פרק ג׳</Link></p></section>;
}
/** המשך דף החג: חלקים שנבנים מהפסוקים השמורים */
export default function HolidayMore({ id }: { id: string }) {
  if (id === "pesach") return <Cups lines={[v("Exodus", 6, 6), v("Exodus", 6, 7)]} />;
  if (id === "sukkot") return <><Species /><BuildSukkah /></>;
  if (id === "shavuot") return <Climb steps={TEN.map(([c, n], i) => ({ t: TEN_T[i], v: v("Exodus", c, n), h: `/study/Exodus.${c}.${n}` }))} />;
  if (id === "tisha-beav") return <><KinotNight lines={[[1, 1], [1, 16], [3, 22], [5, 21]].map(([c, n]) => ({ t: v("Lamentations", c, n), h: `/study/Lamentations.${c}.${n}`, r: `איכה ${hebNumeral(c)}, ${hebNumeral(n)}` }))} /><Descent /></>;
  if (id === "tu-bishvat") return <section className="mt-12" aria-labelledby="hm-7"><h2 id="hm-7" className={H}>מגש, ולכל מין פסוק</h2><ul className="hm-tray">{SEVEN.map(([t, b, c, n]) => <li key={t}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={itemArt(t)!} alt="" width={200} height={200} loading="lazy" /><b>{t}</b><p>{v(b, c, n)}</p><Link href={`/study/${b.replace(/ /g, "_")}.${c}.${n}`}>{HE[b]} {hebNumeral(c)}, {hebNumeral(n)}</Link></li>)}</ul></section>;
  if (id === "purim") return <><section className="mt-12" aria-labelledby="hm-p"><h2 id="hm-p" className={H}>ארבע מצוות היום</h2><ul className="hm-pur">{PURIM.map(([t, x, a, c]) => <li key={t} style={{ background: c }}><Pic a={a} /><b>{t}</b><span>{x}</span></li>)}</ul><svg viewBox="0 0 600 90" className="mt-5 w-full" role="img" aria-label="מסכות פורים">{["#c4513f", "#5b8fb9", "#f3cf62", "#7a5a86", "#6f9a4d"].map((c, i) => <g key={c} transform={`translate(${20 + i * 116} 10)`} stroke="#3a2b1d" strokeWidth="3"><path d="M2 14Q48-8 94 14c4 34-12 52-30 46-8-3-10-12-16-12s-8 9-16 12C14 66-2 48 2 14Z" fill={c} /><ellipse cx="28" cy="28" rx="12" ry="8" fill="#fffdf6" /><ellipse cx="68" cy="28" rx="12" ry="8" fill="#fffdf6" /></g>)}</svg></section>
    <section className="mt-12" aria-labelledby="hm-m"><h2 id="hm-m" className={H}>המגילה נגללת</h2><p className="mt-2 text-lg">פסוק מכל פרק. גוללים לצד.</p><ol className="hm-meg" tabIndex={0} aria-label="מגילת אסתר, פסוק מכל פרק">{ESTHER.map(([c, n, a, t]) => <li key={c}><Pic a={a} /><h3>{t}</h3><p>{v("Esther", c, n)}</p><Link href={`/study/Esther.${c}.${n}`}>פרק {hebNumeral(c)}</Link></li>)}</ol></section></>;
  return null;
}
