"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { scene, ART } from "@/data/kid-art";
import { artName, artOf } from "@/lib/kid-words";
import { kidsStore, markRead } from "@/lib/kids-store";
import { hebrewVoice, speakSequence } from "@/lib/browser-tools";

const Pic = ({ a }: { a: string }) => <svg viewBox="0 0 100 100" className="k-art" aria-hidden dangerouslySetInnerHTML={{ __html: ART[a] }} />;
/** הסיפור כספר מצויר: עמוד לכל משפט, מדפדפים באצבע, ולחיצה על מילה מראה ציור */
export default function KidStory({ id, he, pages, next }: { id: string; he: string; pages: { t: string; art: string[] }[]; next?: { id: string; he: string } }) {
  const [i, setI] = useState(0), [dir, setDir] = useState(1), [word, setWord] = useState<string | null>(null), [night, setNight] = useState(false), [mute, setMute] = useState(false), x = useRef(0), stop = useRef<(() => void) | null>(null);
  const read = kidsStore.use().read.includes(id), last = i === pages.length, go = (n: number) => { stop.current?.(); setWord(null); setDir(n); setI((v) => Math.max(0, Math.min(pages.length, v + n))); };
  useEffect(() => { if (last) markRead(id); }, [last, id]);
  useEffect(() => () => stop.current?.(), []);
  const p = pages[i];
  return (
    <section className="ks" data-night={night || undefined} data-kid-story aria-label={`הסיפור של ${he}, ספר מצויר`} onTouchStart={(e) => { x.current = e.touches[0].clientX; }} onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - x.current; if (Math.abs(d) > 60) go(d > 0 ? 1 : -1); }}>
      {night && <svg className="ks-moon" viewBox="0 0 120 100" aria-hidden><path d="M70 12a38 38 0 1 0 34 54A32 32 0 0 1 70 12Z" fill="#f3cf62" /><path d="M42 52q5 5 10 0M60 58q5 5 10 0M50 70q6 4 12 1" stroke="#6b5423" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>}
      <div key={i} className="ks-p" data-dir={dir}>
        {p ? <><div className="ks-a" dangerouslySetInnerHTML={{ __html: scene(p.art) }} />
          <p className="ks-t">{p.t.split(/(\s+)/).map((w, k) => { const a = artOf(w); return a ? <button key={k} type="button" aria-expanded={word === a} onClick={() => setWord(word === a ? null : a)}>{w}</button> : <span key={k}>{w}</span>; })}</p>
          {word && <p className="ks-w" role="status"><Pic a={word} /><b>{artName(word)}</b></p>}</>
          : <div className="ks-end"><span className="ks-st"><Pic a={pages[0].art[0]} /></span><h2>סיימנו את {he}!</h2><p>המדבקה נוספה לאלבום.</p><p className="flex flex-wrap justify-center gap-3"><Link className="kw-b" href="/kids/world?t=album">לאלבום</Link>{next && <Link className="kw-b" href={`/kids/${next.id}`}>הסיפור הבא: {next.he}</Link>}</p></div>}
      </div>
      <div className="ks-n no-print"><button type="button" className="kw-b" disabled={!i} onClick={() => go(-1)}>הקודם</button><span aria-live="polite">{last ? "סוף" : `עמוד ${i + 1} מתוך ${pages.length}`}</span><button type="button" className="kw-b" disabled={last} onClick={() => go(1)}>הבא</button></div>
      <p className="ks-n no-print"><button type="button" className="kw-l" onClick={() => { if (!p) return; if (!hebrewVoice()) { setMute(true); return; } stop.current?.(); stop.current = speakSequence([{ id: 0, text: p.t }], 0.8, () => {}, {}); }}>להקריא את העמוד</button><button type="button" className="kw-l" aria-pressed={night} onClick={() => setNight(!night)}>{night ? "אור יום" : "לפני השינה"}</button>{mute && <span role="status">במכשיר הזה אין קול עברי. מבקשים ממבוגר לקרוא.</span>}{read && <span className="text-muted">כבר קראנו</span>}</p>
    </section>
  );
}
