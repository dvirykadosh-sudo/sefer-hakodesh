import { ART, scene } from "@/data/kid-art";
import type { AlonEssay, Kid } from "@/lib/alon";
import { atbash } from "@/lib/lashon";
import { bareWord, cloze, rng, shuffle, softName, wordSearch } from "@/lib/puzzles";
import { heRefFromUrl } from "@/lib/refs";
import { hebNumeral, bookHe } from "@/lib/story-labels";
import { storyRef, type Story } from "@/lib/stories";

export interface PageData { title: string; holiday: boolean; id: string; n: number; k: Kid; cover?: string; story: Story; essay: AlonEssay | null; haftarah?: string; times?: { city: string; in: string; out: string }[]; date?: string; ask: string[] }

const Svg = ({ html, className = "" }: { html: string; className?: string }) => <div className={`al-pic ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
const icon = (n: string, line = false) => `<svg viewBox="0 0 100 100" class="k-art${line ? " k-line" : ""}" aria-hidden="true">${ART[n]}</svg>`;
const vRef = (k: Kid) => `${bookHe(k.v[0])} ${hebNumeral(k.v[1])}, ${hebNumeral(k.v[2])}`;

function Head({ d, age, small = false }: { d: PageData; age: string; small?: boolean }) {
  return (
    <div className={`al-head ${small ? "al-small" : ""}`}>
      <div><p className="al-kick">{age}</p>{small ? <p className="al-title">{d.title}</p> : <h2 className="al-title">{d.title}</h2>}</div>
      <div className="al-meta"><p data-al-place hidden />{!small && d.date && <p>{d.date}</p>}</div>
    </div>
  );
}
/** שער: ציור על כל העמוד, שם הפרשה, הפסוק וזמני השבת */
function Cover({ d, scene: s }: { d: PageData; scene: string }) {
  const t = d.times?.[0];
  return (
    <section className="al-page al-cover" data-alon-cover>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/scenes/${s}.webp`} alt="" />
      <p className="al-cv-b"><span data-al-place hidden /></p>
      <div><p>{d.holiday ? "עלון לחג" : "עלון לשבת"}{d.date ? `, ${d.date}` : ""}</p><h2>{d.title}</h2><blockquote>{softName(d.k.v[3])}</blockquote>{t && <p>{t.city}: כניסת השבת {t.in}, יציאתה {t.out}</p>}<p data-al-ded hidden /></div>
    </section>
  );
}
const Foot = () => <footer className="al-foot"><span data-al-ded hidden /><span>ספר הקודש. יש בדף דברי תורה, נא לשמור על קדושתו.</span></footer>;

function Search({ d, size, words, diagonal }: { d: PageData; size: number; words: string[]; diagonal?: boolean }) {
  const { grid } = wordSearch(words, size, `${d.id}${d.n}${size}`, diagonal);
  return (
    <div className="al-search">
      <table aria-label="תפזורת"><tbody>{grid.map((r, y) => <tr key={y}>{r.map((c, x) => <td key={x}>{c}</td>)}</tr>)}</tbody></table>
      <ul>{words.map((w) => <li key={w}>{w}</li>)}</ul>
    </div>
  );
}
const Answers = ({ list }: { list: string[] }) => <p className="al-ans"><b>תשובות:</b> {list.map((x, i) => `${i + 1}. ${x}`).join(" · ")}</p>;
const Lines = ({ n }: { n: number }) => <div className="al-lines" aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} />)}</div>;

function Tiny({ d }: { d: PageData }) {
  const r = rng(`${d.id}${d.n}`);
  const count = shuffle([3, 4, 5, 6, 7], r);
  return (
    <>
      <section className="al-page al-tiny">
        <Head d={d} age="לגיל 4 עד 6" />
        <Svg html={scene(d.k.mo, false, true)} className="al-grow" />
        <p className="al-huge">{d.k.a}</p>
        <div className="al-band"><b>השבוע נעשה:</b> {d.k.m}</div>
        <div className="al-ask"><b>להורים, לשאול ליד השולחן:</b> {d.k.q[0][0]} <i>({d.k.q[0][1]})</i></div>
        <Foot />
      </section>
      <section className="al-page al-tiny">
        <Head d={d} age="צובעים, סופרים וכותבים" small />
        <Svg html={scene(d.k.mo, true, true)} className="al-grow" />
        <h3>כמה יש? כתבו בעיגול</h3>
        <div className="al-count">{d.k.mo.map((m, i) => <div key={m}><span>{Array.from({ length: count[i] }, (_, j) => <span key={j} dangerouslySetInnerHTML={{ __html: icon(m) }} />)}</span><i /></div>)}</div>
        <h3>עוברים בעיפרון על האותיות</h3>
        <div className="al-trace">{d.k.w.slice(0, 2).map((w) => <span key={w}>{w}</span>)}</div>
        <Foot />
      </section>
    </>
  );
}

function Young({ d }: { d: PageData }) {
  return (
    <>
      <section className="al-page al-young">
        <Head d={d} age="לגיל 6 עד 9" />
        <Svg html={scene(d.k.mo, false, true)} className="al-grow" />
        <div className="al-story"><p>{d.k.a}</p><p>{d.k.b}</p></div>
        <figure className="al-verse"><blockquote>{softName(d.k.v[3])}</blockquote><figcaption>{vRef(d.k)}</figcaption></figure>
        <div className="al-band"><b>{d.holiday ? "המשימה לחג:" : "המשימה לשבת:"}</b> {d.k.m}</div>
        <Foot />
      </section>
      <section className="al-page al-young">
        <Head d={d} age="חידות וציור" small />
        <h3>מצאו את המילים, מימין לשמאל ומלמעלה למטה</h3>
        <Search d={d} size={8} words={d.k.w.map(bareWord)} />
        <h3>מי יודע?</h3>
        <ol className="al-qs">{d.k.q.map(([q]) => <li key={q}>{q}<Lines n={1} /></li>)}</ol>
        <Svg html={scene(d.k.mo, true)} className="al-grow" />
        <Answers list={d.k.q.map((x) => x[1])} />
        <Foot />
      </section>
    </>
  );
}

function StoryBox({ s, full = false }: { s: Story; full?: boolean }) {
  return (
    <section className="al-box">
      <p className="al-kick">סיפור והלכה, {storyRef(s)}</p>
      <h3>{s.t}</h3>
      <p>{s.tale}</p>
      {full && <><blockquote>{softName(s.g)} <cite>({heRefFromUrl(s.gr)})</cite></blockquote><p>{s.learn}</p></>}
      <p className="al-hal"><b>ההלכה:</b> {s.hal}</p>
    </section>
  );
}

/** פסוק קצר מספיק להשלמה: עד 16 מילים, בלי לחתוך באמצע הדף */
const shortVerse = (v: string) => { const w = v.split(" "); return w.length > 16 ? `${w.slice(0, 15).join(" ")}…` : v; };

function Middle({ d }: { d: PageData }) {
  const r = rng(`c${d.id}${d.n}`);
  const c = cloze(softName(shortVerse(d.k.v[3])), 3, r);
  const secret = shuffle(d.k.w.map(bareWord).filter((w) => w.length > 3), r).slice(0, 3);
  return (
    <>
      <section className="al-page al-mid">
        <Head d={d} age="לגיל 9 עד 12" />
        <Svg html={scene(d.k.mo)} />
        <div className="al-story"><p>{d.k.b}</p></div>
        <StoryBox s={d.story} />
        <div className="al-band"><b>שאלה לחשוב עליה:</b> {d.k.d}</div>
        <Foot />
      </section>
      <section className="al-page al-mid">
        <Head d={d} age="אתגרים" small />
        <h3>השלימו את הפסוק ({vRef(d.k)})</h3>
        <p className="al-cloze">{c.parts.map((x, i) => <span key={i}>{x ?? <u role="img" aria-label="מילה חסרה" />} </span>)}</p>
        <p className="al-bank">{shuffle(c.missing, r).join("  ·  ")}</p>
        <h3>כתב סתר</h3>
        <p>בכתב אתב״ש האות א מתחלפת עם ת, ב עם ש, ג עם ר, וכן הלאה עד האמצע. מה כתוב כאן?</p>
        <ul className="al-secret">{secret.map((w) => <li key={w}><b>{bareWord(atbash(w))}</b><i /></li>)}</ul>
        <h3>תפזורת, גם באלכסון</h3>
        <Search d={d} size={9} words={d.k.w.map(bareWord)} diagonal />
        <h3>חידון</h3>
        <ol className="al-qs">{d.k.q.map(([q]) => <li key={q}>{q}<Lines n={1} /></li>)}</ol>
        <Answers list={[...d.k.q.map((x) => x[1]), c.missing.join(", "), secret.join(", ")]} />
        <Foot />
      </section>
    </>
  );
}

function Teen({ d }: { d: PageData }) {
  return (
    <>
      <section className="al-page al-teen">
        <Head d={d} age="לגיל 12 עד 16" />
        <div className="al-lead">{d.cover ? <img src={d.cover} alt="" /> : <Svg html={scene(d.k.mo, false, true)} className="al-leadpic" />}<div><p className="al-kick">{d.holiday ? "דילמה לחג" : "דילמה לשבת"}</p><p className="al-big">{d.k.d}</p><figure className="al-verse"><blockquote>{softName(d.k.v[3])}</blockquote><figcaption>{vRef(d.k)}</figcaption></figure></div></div>
        <StoryBox s={d.story} full />
        <Foot />
      </section>
      <section className="al-page al-teen">
        <Head d={d} age="לומדים, חושבים וכותבים" small />
        {d.essay && <section className="al-essay"><h3>{d.essay.t}</h3>{d.essay.ps.map((p, i) => (p.h ? <h4 key={i}>{softName(p.x)}</h4> : <p key={i}>{softName(p.x)}</p>))}{d.essay.m && <p className="al-msg">{softName(d.essay.m)}</p>}</section>}
        <h3>לדיון</h3>
        <ol className="al-qs">{d.story.q.map((q) => <li key={q}>{q}</li>)}</ol>
        <h3>מה דעתכם על הדילמה?</h3>
        <div className="al-fill"><Lines n={14} /></div>
        <Foot />
      </section>
    </>
  );
}

function Adult({ d }: { d: PageData }) {
  return (
    <>
      <section className="al-page al-adult">
        <Head d={d} age={d.holiday ? "עלון לחג" : "עלון השבת"} />
        <div className="al-lead">{d.cover ? <img src={d.cover} alt="" /> : <Svg html={scene(d.k.mo, false, true)} className="al-leadpic" />}<div>
          {d.haftarah && <p>הפטרה: {d.haftarah}</p>}
          {d.times && <table className="al-times"><thead><tr><th>עיר</th><th>כניסה</th><th>יציאה</th></tr></thead><tbody>{d.times.map((t) => <tr key={t.city}><td>{t.city}</td><td>{t.in}</td><td>{t.out}</td></tr>)}</tbody></table>}
          <figure className="al-verse"><blockquote>{softName(d.k.v[3])}</blockquote><figcaption>{vRef(d.k)}</figcaption></figure>
        </div></div>
        {d.essay && <section className="al-essay"><h3>{d.essay.t}</h3>{d.essay.ps.map((p, i) => (p.h ? <h4 key={i}>{softName(p.x)}</h4> : <p key={i}>{softName(p.x)}</p>))}{d.essay.m && <p className="al-msg">{softName(d.essay.m)}</p>}</section>}
        <Foot />
      </section>
      <section className="al-page al-adult">
        <Head d={d} age={d.holiday ? "הלכה ושולחן חג" : "הלכה ושולחן שבת"} small />
        <StoryBox s={d.story} full />
        <h3>לשיחה סביב השולחן</h3>
        <ol className="al-qs">{[d.k.d, ...d.ask].slice(0, 5).map((q) => <li key={q}>{softName(q)}</li>)}</ol>
        <h3>לשאול את הילדים</h3>
        <ul className="al-kidq">{d.k.q.map(([q, a]) => <li key={q}>{q} <i>({a})</i></li>)}</ul>
        <Foot />
      </section>
    </>
  );
}

export default function AlonPages({ age, d, kit = "classic", cover }: { age: string; d: PageData; kit?: string; /** ציור לשער */ cover?: string }) {
  const P = { "4-6": Tiny, "6-9": Young, "9-12": Middle, "12-16": Teen, adults: Adult }[age] ?? Young;
  return <div className="al" data-alon={age} data-kit={kit}>{cover && <Cover d={d} scene={cover} />}<P d={d} /></div>;
}
