import { ART, scene } from "@/data/kid-art";
import { MIDDOT, middaOf } from "@/data/middot";
import { PARASHOT } from "@/data/parashot";
import PUPIL from "@/data/pupil-words.json";
import { KID_SCENE } from "@/components/ui/PageScene";
import { KID, parashot, type Kid } from "@/lib/alon";
import { arrowPuzzle, verseClues, type Arrow } from "@/lib/arrow";
import { coverOf } from "@/lib/covers";
import { artName, artOf } from "@/lib/kid-words";
import { atbash, gematria } from "@/lib/lashon";
import { bareWord, cloze, rng, shuffle, softName } from "@/lib/puzzles";
import { bookHe, hebNumeral } from "@/lib/story-labels";
import { localBook, plainText, verseRef } from "@/lib/tanakh-local";
import { whoSaid } from "@/lib/worksheet";
import { SchoolHead } from "./Handmade";
import { BoxNet, DreidelNet, MishkanCloth, MishkanWalls, ScrollStrips, StandUp, TabletsNet } from "./Nets";

export type P = { id: string; he: string; book: string; code: string };
export const Art = ({ k, line = false }: { k: string; line?: boolean }) => <svg viewBox="0 0 100 100" className={`k-art${line ? " k-line" : ""}`} aria-hidden dangerouslySetInnerHTML={{ __html: ART[k] ?? ART.star }} />;
const Scene = ({ mo, line = false }: { mo: string[]; line?: boolean }) => <div aria-hidden dangerouslySetInnerHTML={{ __html: scene(mo, line) }} />;
const vRef = (k: Kid) => `${bookHe(k.v[0])} ${hebNumeral(k.v[1])}, ${hebNumeral(k.v[2])}`;
const Pic = ({ id, small = false }: { id: string; small?: boolean }) => <img src={`/scenes/${KID_SCENE[id] ?? "light-book"}${small ? "-s" : ""}.webp`} alt="" />; // eslint-disable-line @next/next/no-img-element

/** פסוקי הפרשה, בלי סימני עריכה */
export function versesOf(p: P): { x: string; ref: string }[] {
  const q = PARASHOT.find((x) => x.he === p.he) ?? PARASHOT.find((x) => x.he.replace(/[^א-ת]/g, "") === p.he.replace(/[^א-ת]/g, "")), b = q && localBook(q.book);
  if (!q || !b) return [];
  const out: { x: string; ref: string }[] = [];
  for (let c = q.start[0]; c <= q.end[0]; c++) (b[c - 1] ?? []).forEach((v, i) => { if ((c === q.start[0] && i + 1 < q.start[1]) || (c === q.end[0] && i + 1 > q.end[1])) return; out.push({ x: plainText(v), ref: `${q.book}.${c}.${i + 1}` }); });
  return out;
}
/** מילים עם ציור: קודם מן הפרשה, ואחר כך משאר פרשות החומש */
export function drawnWords(p: P, n: number): { w: string; art: string }[] {
  const same = parashot().filter((x) => x.book === p.book), order = [p, ...same.filter((x) => x.id !== p.id)], out: { w: string; art: string }[] = [];
  for (const x of order) for (const c of [...KID[x.id].w.map((w) => ({ w, art: artOf(w) ?? "" })), ...KID[x.id].mo.map((m) => ({ w: artName(m), art: m }))]) {
    if (out.length === n) return out;
    if (ART[c.art] && /[א-ת]/.test(c.w) && !out.some((o) => o.art === c.art || o.w === c.w)) out.push(c);
  }
  return out;
}

export function Poster({ p }: { p: P }) {
  const k = KID[p.id];
  return (
    <section className="tp tp-poster" aria-label={`פוסטר לפרשת ${p.he}`}>
      <figure><Pic id={p.id} /></figure><div className="tp-po"><SchoolHead /><p>פרשת</p><h2>{p.he}</h2><blockquote>{softName(k.v[3])}</blockquote><cite>{vRef(k)}</cite>
        <ul>{drawnWords(p, 3).map((w) => <li key={w.w}><Art k={w.art} /><b>{w.w}</b></li>)}</ul></div>
    </section>
  );
}
export function WordCards({ p }: { p: P }) {
  const def = new Map((PUPIL as unknown as [string, string][]).map(([w, d]) => [bareWord(w), d])), l = drawnWords(p, 12);
  return <>{[0, 6].map((s) => <section key={s} className="tp tp-cards" aria-label="כרטיסי מילים"><ul>{l.slice(s, s + 6).map((c) => <li key={c.w}><Art k={c.art} /><b>{c.w}</b><p>{def.get(bareWord(c.w)) ?? "\u00a0"}</p></li>)}</ul></section>)}</>;
}
/** זוגות: ציור ומילה. עמוד שני: הגב, כך שבהדפסה דו צדדית כל קלף מקבל גב */
export function MemoryCards({ p }: { p: P }) {
  const l = drawnWords(p, 12), cards = l.flatMap((c) => [{ ...c, pic: true }, { ...c, pic: false }]);
  return <>{[0, 12].map((s) => [
    <section key={`f${s}`} className="tp tp-mem" aria-label="פני הקלפים"><ul>{cards.slice(s, s + 12).map((c) => <li key={c.w + c.pic}>{c.pic ? <Art k={c.art} /> : <b>{c.w}</b>}</li>)}</ul></section>,
    <section key={`b${s}`} className="tp tp-mem tp-back" aria-label="גב הקלפים"><ul>{Array.from({ length: 12 }, (_, i) => <li key={i}><span><Art k="star" /><i>{p.he}</i></span></li>)}</ul></section>,
  ])}</>;
}
export function Summer({ list, book, en }: { list: P[]; book: string; en: string }) {
  const cover = coverOf(en), pages = Array.from({ length: Math.ceil(list.length / 2) }, (_, i) => list.slice(i * 2, i * 2 + 2));
  return (
    <>
      <section className="tp tp-su0" aria-label="שער החוברת"><SchoolHead /><p>חוברת קיץ</p><h2>חומש {book}</h2>{cover ? <img src={cover.large} alt="" /> : <Pic id={list[0].id} />}{/* eslint-disable-line @next/next/no-img-element */}<div><p>החוברת של <u /></p><p>עמוד אחד בכל שבוע, וכשהחופש נגמר סיימנו חומש.</p></div></section>
      {pages.map((pg, n) => <section key={n} className="tp tp-su" aria-label={`שבוע ${n + 1}`}><div className="tp-su-h"><b>שבוע {n + 1}</b><span>מסמנים כשסיימנו <i /></span></div>
        {pg.map((p) => { const k = KID[p.id]; return <article key={p.id}><h3>פרשת {p.he}</h3><div className="tp-su-g"><p>{k.a}</p><Scene mo={k.mo} line /></div><p><b>{k.q[0][0]}</b></p><i className="tp-ln" /><i className="tp-ln" /><p><b>עושים השבוע:</b> {k.m}</p></article>; })}<p className="tp-n">{n + 1}</p></section>)}
      <section className="tp tp-su9" aria-label="תשובות ותעודה"><div className="cf cf-gold"><p>כל הכבוד!</p><h2><u /></h2><p>סיים או סיימה את חוברת הקיץ<br />על חומש {book}</p></div><div className="tp-key"><b>תשובות להורים</b><p>{list.map((p) => `${p.he}: ${KID[p.id].q[0][1]}`).join(". ")}.</p></div></section>
    </>
  );
}
export function Folds({ p }: { p: P }) {
  const w = softName(KID[p.id].v[3]).split(" "), h = Math.ceil(w.length / 2);
  return (
    <>
      <section className="tp tp-net" aria-label="סביבון"><h2>סביבון</h2><p>גוזרים לפי הקו העבה, מקפלים לפי הקו המקווקו ומדביקים את הלשוניות. דוחפים מקל קצר דרך החור.</p><DreidelNet /></section>
      <section className="tp tp-net" aria-label="לוחות הברית"><h2>לוחות הברית</h2><p>גוזרים, מקפלים לשניים ואת הרגל לאחור. עומד על השולחן בחג השבועות.</p><TabletsNet /></section>
      <section className="tp tp-net" aria-label="מגילה"><h2>מגילה</h2><p>גוזרים שתי רצועות, מדביקים אותן זו לזו ומלפפים את הקצוות סביב שתי קשיות. בשורות הריקות כותבים מה למדנו בפרשה.</p><ScrollStrips title={`פרשת ${p.he}`} lines={[w.slice(0, h).join(" "), w.slice(h).join(" ")]} /></section>
    </>
  );
}
export function Mishkan() {
  const gold = "#efcf74", bronze = "#c98b4e";
  return (
    <>
      <section className="tp tp-net" aria-label="קירות המשכן"><h2>המשכן: הקירות</h2><p>מדביקים את הדף על בריסטול, גוזרים ומקפלים את שלושת הקירות כלפי מעלה. עשרים קרשים בכל צד, שמונה במערב, ובמזרח הפתח. כל אמה היא חמישה מילימטרים.</p><MishkanWalls /></section>
      <section className="tp tp-net" aria-label="היריעות"><h2>המשכן: היריעות והפרוכת</h2><p>היריעות מכסות את הגג. את הפרוכת תולים בין הקודש לקודש הקדשים, ואת המסך בפתח שבמזרח.</p><MishkanCloth />
        <div className="net-g" style={{ marginTop: "8mm" }}><StandUp name="המנורה" w={60} h={52}><g dangerouslySetInnerHTML={{ __html: ART.menorah }} /></StandUp><StandUp name="הכיור" w={60} h={52}><g dangerouslySetInnerHTML={{ __html: ART.pot }} /></StandUp></div>
        <h3>המקום של כל כלי</h3><ul><li>קודש הקדשים: הארון.</li><li>הקודש: המנורה בדרום, השולחן בצפון, ומזבח הזהב באמצע.</li><li>החצר: מזבח העולה, והכיור בינו ובין הפתח.</li></ul><p className="tp-src">לפי שמות, פרקים כ״ה עד ל׳ ופרק מ׳.</p></section>
      <section className="tp tp-net" aria-label="כלי המשכן"><h2>המשכן: הכלים</h2><p>הכלים מוגדלים כדי שיהיה אפשר לגזור ולקפל אותם, ולכן אינם בקנה המידה של הקירות.</p>
        <div className="net-g"><BoxNet l={38} d={23} h={23} name="הארון" fill={gold} /><BoxNet l={34} d={17} h={25} name="השולחן" fill={gold} /><BoxNet l={16} d={16} h={30} name="מזבח הזהב" fill={gold} /><BoxNet l={32} d={32} h={20} name="מזבח העולה" fill={bronze} /></div></section>
    </>
  );
}
export function MiddaPage({ m }: { m: string }) {
  const d = middaOf(m), [b, c, v] = d.v.split("."), text = plainText(localBook(b)![Number(c) - 1][Number(v) - 1]);
  return (
    <section className="tp tp-mid" aria-label={`מידת החודש: ${d.t}`}><SchoolHead /><div className="tp-mid-t"><Art k={d.art} /><div><p>מידת החודש</p><h2>{d.t}</h2></div></div><blockquote>{softName(text)}</blockquote><cite>{verseRef(d.v)}</cite><p className="tp-mid-x">{d.x}</p>
      <ol>{d.do.map((x, i) => <li key={x}><b>שבוע {["ראשון", "שני", "שלישי", "רביעי"][i]}</b><span>{x}</span></li>)}</ol><p>על כל מעשה טוב צובעים כוכב:</p><div className="tp-stars">{Array.from({ length: 30 }, (_, i) => <Art key={i} k="star" line />)}</div></section>
  );
}
export { MIDDOT };

/** גיליון לשולחן השבת: חידות מכל הסוגים, והתשובות הפוכות בתחתית */
export function TablePage({ p, n }: { p: P; n: number }) {
  const k = KID[p.id], r = rng(`tbl${p.id}${n}`), vs = versesOf(p), said = shuffle(vs.flatMap((v) => { const s = whoSaid(v.x); return s && s.quote.length < 75 ? [{ ...s, quote: softName(s.quote), who: softName(s.who), to: softName(s.to) }] : []; }), r).slice(0, 2);
  const words = shuffle(k.w.map(bareWord).filter((w) => w.length > 2), r), code = words[0], sums = words.slice(1, 3), pick = shuffle(vs.filter((v) => { const l = v.x.split(" ").length; return l > 6 && l < 15; }), r)[0], cl = pick && cloze(softName(pick.x), 2, r);
  const ans = [...k.q.map((x) => x[1]), ...said.map((s) => `${s.who} אל ${s.to}`), code, ...sums.map((w) => String(gematria(w))), ...(cl ? [cl.missing.join(", ")] : [])];
  let i = 0; const No = () => <b className="tb-n">{++i}</b>;
  return (
    <section className="tp tp-tbl" aria-label={`חידות לשולחן השבת, פרשת ${p.he}`}><figure><Pic id={p.id} /><figcaption><SchoolHead /><p>חידות לשולחן השבת</p><h2>פרשת {p.he}</h2></figcaption></figure>
      <div className="tb-g"><div><h3>לקטנים</h3>{k.q.slice(0, 2).map(([q]) => <p key={q}><No />{q}</p>)}</div><div><h3>לגדולים יותר</h3>{k.q.slice(2).map(([q]) => <p key={q}><No />{q}</p>)}</div>
        {said.length > 0 && <div><h3>מי אמר למי</h3>{said.map((s) => <p key={s.quote}><No />״{s.quote.replace(/[׃:]$/, "")}״</p>)}</div>}
        <div><h3>כתב סתר</h3><p><No />באתב״ש א היא ת וב היא ש. מה כתוב כאן? <b className="tb-c">{atbash(code)}</b></p><h3>כמה זה בגימטריה</h3>{sums.map((w) => <p key={w}><No />{w}</p>)}</div>
        {cl && <div className="tb-w"><h3>מה חסר בפסוק</h3><p><No />{cl.parts.map((x, j) => <span key={j}>{x ?? <u />} </span>)}</p></div>}
        <div className="tb-w tb-q"><h3>לדבר על זה</h3><p>{k.d}</p></div></div>
      <p className="tb-a"><b>תשובות:</b> {ans.map((x, j) => `${j + 1}. ${x}`).join(" · ")}</p></section>
  );
}
export function arrowOf(p: P, n: number): Arrow {
  const seed = `arrow${p.id}${n}`, kid = KID[p.id].q.filter(([q, a]) => /^[א-ת]{2,6}$/.test(a) && q.length < 30).map(([q, a]) => ({ w: a, clue: q.replace(/\?$/, "") }));
  return arrowPuzzle([...kid, ...verseClues(versesOf(p).map((v) => v.x), seed).filter((c) => !kid.some((q) => q.w === c.w)).slice(0, 34)], 9, 12, seed);
}
function Grid({ a, solved, art }: { a: Arrow; solved: boolean; art: string[] }) {
  let e = 0;
  return <table className="ar" data-solved={solved || undefined}><tbody>{a.cells.map((row, y) => <tr key={y}>{row.map((c, x) => c?.k === "l" ? <td key={x}>{solved ? c.ch : ""}</td> : c ? <td key={x} className="ar-c">{c.a && <span>{c.a}<i aria-label="שמאלה">◂</i></span>}{c.d && <span>{c.d}<i aria-label="למטה">▾</i></span>}</td> : <td key={x} className="ar-x">{e++ % 4 === 0 && <Art k={art[(e >> 2) % art.length]} />}</td>)}</tr>)}</tbody></table>;
}
export function ArrowPages({ p, n }: { p: P; n: number }) {
  const a = arrowOf(p, n), art = drawnWords(p, 6).map((x) => x.art);
  return (
    <>
      <section className="tp tp-ar" aria-label={`תשחץ לפרשת ${p.he}`}><SchoolHead /><div className="tp-ar-h"><h2>תשחץ</h2><p>פרשת {p.he}</p></div><p>ההגדרות הן קטעים מפסוקי הפרשה. משלימים את המילה שבמקום הקו וכותבים אותה לפי כיוון החץ.</p><Grid a={a} solved={false} art={art} /></section>
      <section className="tp tp-ar tp-ans" aria-label="פתרון"><div className="tp-ar-h"><h2>פתרון התשחץ</h2><p>פרשת {p.he}</p></div><Grid a={a} solved art={art} /></section>
    </>
  );
}
