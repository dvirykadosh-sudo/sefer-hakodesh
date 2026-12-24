"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { motionOk } from "@/lib/motion";
import PageFlip from "./PageFlip";

export interface HomeBookItem {
  code: string;
  he: string;
  cover: string | null;
  verses: string[];
  units: string;
  hours: number;
  essays: { t: string; href: string }[];
  first: string;
}

/** הספר הגדול של דף הבית: 39 ספרי התנ״ך, ספר בכל כפולה. נפתח כשמגיעים אליו ומזדקף עם הגלילה */
export default function HomeBook({ items, sections }: { items: HomeBookItem[]; sections: { he: string; at: number }[] }) {
  const [spread, setSpread] = useState(-1);
  const [narrow, setNarrow] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const opened = useRef(false);

  useEffect(() => {
    const mq = matchMedia("(max-width: 700px)");
    const on = () => {
      setNarrow(mq.matches);
      if (mq.matches) setSpread((s) => Math.max(0, s));
    };
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    if (!motionOk()) {
      opened.current = true;
      setSpread((s) => Math.max(0, s));
      return;
    }
    let raf = 0;
    const upd = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const k = Math.max(0, Math.min(1, (innerHeight * 0.95 - r.top) / (innerHeight * 0.75)));
      el.style.setProperty("--pf-tilt", `${(34 - 30 * k).toFixed(1)}deg`);
      if (k > 0.45 && !opened.current) {
        opened.current = true;
        setSpread((s) => (s === -1 ? 0 : s));
      }
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(upd);
    };
    upd();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => {
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, []);

  const change = useCallback((s: number) => {
    opened.current = true;
    setSpread(s);
  }, []);

  const Art = ({ b }: { b: HomeBookItem }) => (
    // eslint-disable-next-line @next/next/no-img-element
    b.cover ? <img src={b.cover} alt="" draggable={false} className="h-full w-full object-cover" /> : <div className="pf-blank" />
  );
  const Text = ({ b }: { b: HomeBookItem }) => (
    <div className="hb-text">
      <h2>{b.he}</h2>
      <p className="hb-verse">{b.verses[0]}</p>
      {b.essays.length > 0 && <ul className="hb-es">{b.essays.map((e) => <li key={e.href}><Link href={e.href} draggable={false} prefetch={false}>{e.t}</Link></li>)}</ul>}
      <div className="hb-foot">
        <p>{b.units}, כ-{b.hours} שעות קריאה</p>
        <p>
          <Link href={`/sifrei/${b.code}`} draggable={false}>לספר</Link>
          <Link href={b.first} draggable={false}>לקריאה מהתחלה</Link>
        </p>
      </div>
    </div>
  );
  const page = (i: number) => {
    if (narrow) return items[i] ? <Text b={items[i]} /> : null;
    const b = items[Math.floor(i / 2)];
    return b ? i % 2 === 0 ? <Art b={b} /> : <Text b={b} /> : null;
  };
  const cur = Math.max(0, spread);
  const section = [...sections].reverse().find((s) => s.at <= cur);

  return (
    <div ref={wrap} className="hb" data-home-book>
      <PageFlip
        key={narrow ? "n" : "w"}
        count={narrow ? items.length : items.length * 2}
        page={page}
        spread={spread}
        onSpread={change}
        single={narrow}
        speed={1100}
        label="תורה נביאים וכתובים ספר הקודש"
        cover={
          <div className="hb-cover">
            <span className="hb-cover-in">
              <b>תורה נביאים וכתובים</b>
              <i>ספר הקודש</i>
            </span>
          </div>
        }
      />
      <div className="hb-bar">
        <button type="button" onClick={() => change(Math.max(0, cur - 1))} disabled={spread <= 0} className="press">הקודם</button>
        <p role="status">{items[cur]?.he}</p>
        <button type="button" onClick={() => change(Math.min(items.length - 1, spread + 1))} disabled={cur >= items.length - 1} className="press">הבא</button>
      </div>
      <div className="hb-secs" role="group" aria-label="מעבר לחלק בתנ״ך">
        {sections.map((s) => (
          <button key={s.he} type="button" aria-pressed={section === s} onClick={() => change(s.at)} className="press">{s.he}</button>
        ))}
      </div>
    </div>
  );
}
